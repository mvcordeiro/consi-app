const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const source = readFileSync(resolve(__dirname, '../src/data/nuvem/cliente.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});

function abrir(valores, falhar = () => false, antesDeApagar = () => {}) {
  const exports = {};
  let armazenamento;
  let chave;
  const modulos = {
    '@supabase/supabase-js': {
      createClient(_url, _key, { auth }) {
        armazenamento = auth.storage;
        chave = auth.storageKey;
        return { auth: { startAutoRefresh() {} } };
      },
    },
    'expo-constants': { __esModule: true,
      default: { expoConfig: { extra: { supabase: { url: 'https://test.invalid', anonKey: 'test' } } } },
    },
    'expo-secure-store': {
      async getItemAsync(k) { return valores.get(k) ?? null; },
      async setItemAsync(k, v) {
        if (falhar(k, v)) throw new Error('Falha de gravação no teste');
        valores.set(k, v);
      },
      async deleteItemAsync(k) {
        await antesDeApagar(k);
        valores.delete(k);
      },
    },
    'react-native': {
      AppState: { addEventListener() {} },
      Platform: { OS: 'android' },
    },
  };
  new Function('require', 'exports', outputText)((id) => modulos[id], exports);
  exports.nuvem();
  return {
    ler: () => armazenamento.getItem(chave),
    salvar: (valor) => armazenamento.setItem(chave, valor),
    apagar: () => armazenamento.removeItem(chave),
  };
}

const anterior = 'a'.repeat(1500);
const seguinte = 'b'.repeat(1200);

test('refresh interrompido preserva a sessão anterior após reabrir', async () => {
  const valores = new Map();
  await abrir(valores).salvar(anterior);
  let pedacos = 0;
  const duranteFalha = abrir(valores, (_k, v) => v.startsWith('b') && ++pedacos === 2);
  await assert.rejects(duranteFalha.salvar(seguinte), /Falha de gravação/);
  assert.equal(await abrir(valores).ler(), anterior);
  await abrir(valores).salvar(seguinte);
  assert.equal(await abrir(valores).ler(), seguinte);
  await abrir(valores).apagar();
  assert.equal(await abrir(valores).ler(), null);
  assert.equal(valores.size, 0);
});

test('sessão instalada com o formato antigo continua disponível até a troca completa', async () => {
  const chave = 'consi.nuvem.sessao';
  const valores = new Map([
    [chave + '.n', '3'],
    [chave + '.0', anterior.slice(0, 512)],
    [chave + '.1', anterior.slice(512, 1024)],
    [chave + '.2', anterior.slice(1024)],
  ]);
  assert.equal(await abrir(valores).ler(), anterior);
  const duranteFalha = abrir(valores, (k) => k === chave + '.n');
  await assert.rejects(duranteFalha.salvar(seguinte), /Falha de gravação/);
  assert.equal(await abrir(valores).ler(), anterior);
  await abrir(valores).salvar(seguinte);
  assert.equal(await abrir(valores).ler(), seguinte);
  await abrir(valores).apagar();
  assert.equal(valores.size, 0);
});

test('primeira gravação incompleta não vira sessão e a saída limpa os pedaços', async () => {
  const valores = new Map();
  let pedacos = 0;
  const duranteFalha = abrir(valores, (_k, v) => v.startsWith('a') && ++pedacos === 2);
  await assert.rejects(duranteFalha.salvar(anterior), /Falha de gravação/);
  assert.equal(await abrir(valores).ler(), null);
  await abrir(valores).apagar();
  assert.equal(valores.size, 0);
});

test('uma falha na limpeza não libera a fila enquanto outro banco ainda está sendo apagado', async () => {
  const valores = new Map();
  await abrir(valores).salvar(anterior);
  await assert.rejects(abrir(valores, (k) => k.endsWith('.sessao.n')).salvar(seguinte));

  let iniciouLimpeza;
  const limpezaIniciada = new Promise((resolve) => { iniciouLimpeza = resolve; });
  let liberarLimpeza;
  const limpezaPendente = new Promise((resolve) => { liberarLimpeza = resolve; });
  const falhas = abrir(valores, undefined, async (k) => {
    if (k.endsWith('.b.0')) throw new Error('Falha ao apagar pedaço');
    if (k.endsWith('.a.0')) {
      iniciouLimpeza();
      await limpezaPendente;
    }
  });
  const saida = assert.rejects(falhas.apagar(), /Falha ao apagar pedaço/);
  await limpezaIniciada;
  let salvou = false;
  const gravacao = falhas.salvar(seguinte).then(() => { salvou = true; });
  try {
    await new Promise(setImmediate);
    assert.equal(salvou, false);
  } finally {
    liberarLimpeza();
    await saida;
    await gravacao;
  }
  assert.equal(await abrir(valores).ler(), seguinte);
});
