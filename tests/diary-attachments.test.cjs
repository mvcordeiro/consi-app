const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const source = readFileSync(join(__dirname, '../src/data/arquivos.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});

function abrir() {
  const uri = 'file:///cache/foto.jpg';
  const foto = new Uint8Array([255, 216, 255]);
  const arquivos = new Map([[uri, foto]]);
  const pastas = new Set();
  const falhas = { ler: false, cifrar: false, escrever: false, apagar: false };
  let chaveApagada = false;

  class Directory {
    constructor(pai, nome) { this.uri = pai + nome + '/'; }
    get exists() { return pastas.has(this.uri); }
    create() { pastas.add(this.uri); }
    delete() {
      if (falhas.apagar) throw new Error('disco indisponível');
      for (const nome of arquivos.keys()) if (nome.startsWith(this.uri)) arquivos.delete(nome);
      pastas.delete(this.uri);
    }
  }
  class File {
    constructor(pai, nome) {
      this.uri = nome ? pai.uri + nome : pai;
      this.name = this.uri.split('/').at(-1);
    }
    get exists() { return arquivos.has(this.uri); }
    async bytes() {
      if (falhas.ler || !this.exists) throw new Error('leitura falhou');
      return arquivos.get(this.uri);
    }
    write(bytes) {
      arquivos.set(this.uri, bytes);
      if (falhas.escrever) throw new Error('gravação falhou');
    }
    delete() { arquivos.delete(this.uri); }
  }

  const chave = { encoded: async () => '00' };
  const modulos = {
    react: {},
    'react-native': { Platform: { OS: 'android' } },
    'expo-file-system': { Directory, File, Paths: { cache: 'file:///cache/', document: 'file:///document/' } },
    'expo-secure-store': {
      async getItemAsync() { return '00'; },
      async deleteItemAsync() { chaveApagada = true; },
    },
    'expo-crypto': {
      AESEncryptionKey: { async import() { return chave; } },
      async aesEncryptAsync(bytes) {
        if (falhas.cifrar) throw new Error('criptografia falhou');
        return { async combined() { return bytes.map((byte) => byte ^ 42); } };
      },
      AESSealedData: { fromCombined: (bytes) => bytes },
      async aesDecryptAsync(bytes) { return bytes.map((byte) => byte ^ 42); },
    },
  };
  const api = {};
  new Function('require', 'exports', outputText)((id) => modulos[id], api);
  return { api, arquivos, uri, foto, falhas, chaveApagada: () => chaveApagada };
}

test('falhas de leitura, criptografia e gravação mantêm a foto original para tentar de novo', async () => {
  const { api, arquivos, uri, foto, falhas } = abrir();
  for (const falha of ['ler', 'cifrar', 'escrever']) {
    falhas[falha] = true;
    await assert.rejects(api.guardarAnexoDiario(uri));
    assert.deepEqual([...arquivos], [[uri, foto]]);
    falhas[falha] = false;
  }
  const guardado = await api.guardarAnexoDiario(uri);
  assert.notEqual(guardado, uri);
  assert.notDeepEqual(arquivos.get(guardado), foto);
  assert.equal(await api.guardarAnexoDiario(guardado), guardado);
  assert.deepEqual(await api.lerArquivoParaExportar(guardado), foto);
  assert.deepEqual(await api.lerArquivoParaExportar(uri), foto);
  assert.equal(arquivos.size, 2);
});

test('apagar anexos informa falhas e preserva a chave até remover os arquivos', async () => {
  const { api, arquivos, uri, falhas, chaveApagada } = abrir();
  const guardado = await api.guardarAnexoDiario(uri);
  falhas.apagar = true;
  await assert.rejects(api.apagarAnexos(), /disco indisponível/);
  assert.equal(arquivos.has(guardado), true);
  assert.equal(chaveApagada(), false);
  falhas.apagar = false;
  await api.apagarAnexos();
  assert.equal(arquivos.has(guardado), false);
  assert.equal(chaveApagada(), true);
});
