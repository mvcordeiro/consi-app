const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

function load(file, dependencies) {
  const source = readFileSync(resolve(__dirname, file), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  function requireStub(name) {
    assert.ok(Object.hasOwn(dependencies, name), `Missing test dependency ${name}`);
    return dependencies[name];
  }
  new Function('require', 'exports', outputText)(requireStub, exports);
  return exports;
}

test('a failed database open leaves existing data available after retry', async () => {
  const failure = new Error('temporary key store failure');
  const stored = [{ em: 1, emocao: 'alegria', texto: 'Entrada antiga' }];
  let keyUnavailable = true;
  const handles = [];
  const sqlite = {
    async openDatabaseAsync() {
      const handle = {
        closed: false,
        async closeAsync() { this.closed = true; },
        async execAsync() {},
        async getFirstAsync(sql) { return sql.includes('user_version') ? { user_version: 999 } : {}; },
        async getAllAsync(sql) { return sql.includes('FROM momentos') ? [...stored] : []; },
      };
      handles.push(handle);
      return handle;
    },
    async deleteDatabaseAsync() { stored.length = 0; },
  };
  const { lerMomentos } = load('../src/data/banco.ts', {
    '@react-native-async-storage/async-storage': { default: {} },
    'expo-crypto': {},
    'expo-file-system': { File: class {} },
    'expo-secure-store': {
      async getItemAsync() {
        if (keyUnavailable) {
          keyUnavailable = false;
          throw failure;
        }
        return 'ab'.repeat(32);
      },
    },
    'expo-sqlite': sqlite,
    'react-native': { Platform: { OS: 'android' } },
    './arquivos': {},
  });

  await assert.rejects(lerMomentos(), failure);
  assert.equal(handles[0].closed, true);
  assert.deepEqual(await lerMomentos(), [{ em: 1, id: 'alegria', texto: 'Entrada antiga' }]);
});

test('a failed diary save rejects and retry saves the same draft once', async () => {
  const failure = new Error('temporary write failure');
  let rejectWrite = true;
  let rejectRead = true;
  let entries = [];
  const { adicionarMomento, carregarMomentos } = load('../src/data/momentos.ts', {
    react: {},
    './banco': {
      async lerMomentos() {
        if (rejectRead) throw failure;
        return entries;
      },
      async lerEstado() { return null; },
      async sincronizarMomentos(_before, after) {
        if (rejectWrite) throw failure;
        entries = after;
      },
    },
    './nomesEmocoes': { idEmocaoAtual: (id) => id },
    './piloto': { registrar() {} },
  });

  const draft = { em: 42, id: 'alegria', texto: 'Meu rascunho', anexos: [{ tipo: 'foto', uri: 'file:///foto' }] };
  await assert.rejects(adicionarMomento(draft), failure);
  rejectRead = false;
  await assert.rejects(adicionarMomento(draft), failure);
  assert.deepEqual(await carregarMomentos(), []);
  rejectWrite = false;
  assert.deepEqual(await adicionarMomento(draft), draft);
  assert.deepEqual(entries, [draft]);
});


test('a failed diary read is reported and a retry brings the moments back without restarting', async () => {
  const failure = new Error('temporary read failure');
  let rejectRead = true;
  const saved = [{ em: 7, id: 'alegria', texto: 'Ainda aqui' }];
  const { carregarMomentos, tentarLerDeNovo, useFalhaLeitura } = load('../src/data/momentos.ts', {
    react: { useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot() },
    './banco': {
      async lerMomentos() {
        if (rejectRead) throw failure;
        return saved;
      },
      async lerEstado() { return null; },
      async sincronizarMomentos() {},
    },
    './nomesEmocoes': { idEmocaoAtual: (id) => id },
  });

  assert.deepEqual(await carregarMomentos(), []);
  assert.equal(useFalhaLeitura(), true);
  rejectRead = false;
  assert.deepEqual(await tentarLerDeNovo(), saved);
  assert.equal(useFalhaLeitura(), false);
});
