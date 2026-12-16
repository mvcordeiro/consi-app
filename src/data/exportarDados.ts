import { Directory, File, Paths } from 'expo-file-system';
import { strToU8, Zip, ZipPassThrough } from 'fflate';

import { lerArquivoParaExportar } from './arquivos';
import { exportarTudo } from './banco';

export function pastaExportacoes() {
  return new Directory(Paths.cache, 'exportacoes');
}

export function limparExportacoes() {
  const pasta = pastaExportacoes();
  if (pasta.exists) pasta.delete();
  for (const item of Paths.cache.list()) {
    if (item instanceof File && /^consi-meus-dados-\d{4}-\d{2}-\d{2}\.json$/.test(item.name)) item.delete();
  }
}

function extensao(uri: string) {
  if (uri.startsWith('data:')) {
    const tipo = /^data:(?:image|audio|video)\/([\w-]+)/.exec(uri)?.[1];
    return tipo === 'mp4' && uri.startsWith('data:audio/') ? 'm4a' : tipo ?? 'bin';
  }
  return /\.([a-z0-9]{1,8})$/i.exec(uri.split(/[?#]/)[0])?.[1] ?? 'bin';
}

function caminhoDoApp(uri: string) {
  const caminho = decodeURIComponent(uri);
  if (caminho.split('/').some((parte) => parte === '..' || parte === '.')) return false;
  if (/[\\\0]/.test(caminho)) return false;
  return [Paths.document, Paths.cache].some(({ uri: pasta }) =>
    caminho.startsWith(decodeURIComponent(pasta).replace(/\/?$/, '/')),
  );
}

export async function exportarArquivo(destino: File): Promise<number> {
  const dados = await exportarTudo();
  destino.create();
  const aberto = destino.open();
  const saida: Uint8Array[] = [];
  const zip = new Zip((erro, bytes) => {
    if (erro) throw erro;
    saida.push(bytes);
  });

  const escreverSaida = async () => {
    for (const bytes of saida) await aberto.writeBytes(bytes);
    saida.length = 0;
  };
  const adicionar = async (nome: string, bytes: Uint8Array) => {
    const item = new ZipPassThrough(nome);
    zip.add(item);
    item.push(bytes, true);
    await escreverSaida();
  };

  const arquivos = new Map<string, string | null>();
  let indisponiveis = 0;
  const camposMidia = new Set(['uri', 'imagem', 'capa', 'foto', 'consi:perfil:foto']);
  async function copiarReferencias(valor: unknown, campoMidia = false): Promise<unknown> {
    if (campoMidia && typeof valor === 'string' && /^(file:|content:|blob:|data:(image|audio|video)\/)/.test(valor)) {
      if (arquivos.has(valor)) return arquivos.get(valor);
      const bytes = await (async () => {
        if (valor.startsWith('content:') || (valor.startsWith('file:') && !caminhoDoApp(valor))) return null;
        return lerArquivoParaExportar(valor);
      })().catch(() => null);
      if (bytes === null) {
        indisponiveis++;
        arquivos.set(valor, null);
        return null;
      }
      const nome = `anexos/${arquivos.size + 1}.${extensao(valor)}`;
      await adicionar(nome, bytes);
      arquivos.set(valor, nome);
      return nome;
    }
    if (Array.isArray(valor)) {
      const itens = [];
      for (const item of valor) itens.push(await copiarReferencias(item));
      return itens;
    }
    if (valor && typeof valor === 'object') {
      const entradas: [string, unknown][] = [];
      for (const [campo, item] of Object.entries(valor)) {
        entradas.push([campo, await copiarReferencias(item, camposMidia.has(campo))]);
      }
      return Object.fromEntries(entradas);
    }
    return valor;
  }

  try {
    const registros = {
      ...dados,
      momentos: await copiarReferencias(dados.momentos),
      estado: await copiarReferencias(dados.estado),
      anexosIndisponiveis: indisponiveis,
    };
    await adicionar('dados.json', strToU8(JSON.stringify(registros, null, 2)));
    zip.end();
    await escreverSaida();
    return indisponiveis;
  } finally {
    aberto.close();
  }
}
