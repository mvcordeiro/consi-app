const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');
const { unzipSync, strFromU8 } = require('fflate');

function load(file, dependencies) {
  const source = fs.readFileSync(path.resolve(__dirname, file), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  });
  const exports = {};
  new Function('require', 'exports', outputText)((name) => {
    assert.ok(Object.hasOwn(dependencies, name), name);
    return dependencies[name];
  }, exports);
  return exports;
}

test('o ZIP abre fora do app e inclui mídia, Pausas e referências portáteis', async () => {
  const foto = 'file:///app/files/anexos/foto.jpg';
  const audio = 'file:///app/files/anexos/nota.m4a';
  const segredo = 'file:///app/files/anexos/../segredo.jpg';
  const invocacoes = [];
  const { exportarArquivo } = load('../src/data/exportarDados.ts', {
    'expo-file-system': {
      Paths: { document: { uri: 'file:///app/files/' }, cache: { uri: 'file:///app/cache/' } },
    },
    fflate: require('fflate'),
    './banco': {
      async exportarTudo() {
        return {
          formato: 2,
          momentos: [{ texto: foto, anexos: [{ uri: foto }, { uri: audio }, { uri: segredo }] }],
          pausas: [{ em: 9, desfecho: 'seguiu' }],
          estado: { capa: foto },
        };
      },
    },
    './arquivos': {
      async lerArquivoParaExportar(uri) {
        invocacoes.push(uri);
        return uri === foto ? Uint8Array.of(255, 216, 255) : Uint8Array.of(4, 5, 6);
      },
    },
  });

  const partes = [];
  let fechado = false;
  const total = await exportarArquivo({
    create() {},
    open() {
      return {
        async writeBytes(bytes) { partes.push(Buffer.from(bytes)); },
        close() { fechado = true; },
      };
    },
  });
  assert.equal(fechado, true);
  assert.equal(total, 1);
  assert.deepEqual(invocacoes, [foto, audio]);
  const zip = unzipSync(Buffer.concat(partes));
  assert.deepEqual([...zip['anexos/1.jpg']], [255, 216, 255]);
  assert.deepEqual([...zip['anexos/2.m4a']], [4, 5, 6]);
  const dados = JSON.parse(strFromU8(zip['dados.json']));
  assert.equal(dados.estado.capa, 'anexos/1.jpg');
  assert.equal(dados.momentos[0].texto, foto);
  assert.deepEqual(dados.momentos[0].anexos.map(({ uri }) => uri), ['anexos/1.jpg', 'anexos/2.m4a', null]);
  assert.deepEqual(dados.pausas, [{ em: 9, desfecho: 'seguiu' }]);
  assert.equal(dados.anexosIndisponiveis, 1);
});

test('apagar tudo informa falha parcial e permite repetir com o banco já ausente', async () => {
  let bancoExiste = true;
  let falhaAnexo = true;
  let limpou = false;
  const { apagarTudo } = load('../src/data/banco.ts', {
    '@react-native-async-storage/async-storage': { async clear() { limpou = true; } },
    'expo-crypto': {},
    'expo-file-system': { File: class { exists = false; } },
    'expo-secure-store': { async deleteItemAsync() {} },
    'expo-sqlite': {
      defaultDatabaseDirectory: '/app/files/SQLite',
      async deleteDatabaseAsync() {
        if (!bancoExiste) throw Object.assign(new Error(), { code: 'ERR_DATABASE_NOT_FOUND' });
        bancoExiste = false;
      },
    },
    'react-native': { Platform: { OS: 'android' } },
    './arquivos': {
      async apagarAnexos() {
        if (falhaAnexo) throw new Error('Falha nos anexos');
      },
    },
  });

  await assert.rejects(apagarTudo(), /Falha nos anexos/);
  assert.equal(bancoExiste, false);
  assert.equal(limpou, false);
  falhaAnexo = false;
  await apagarTudo();
  assert.equal(limpou, true);
});
