/**
 * Saudação dinâmica do hero da Home (issue #7). No lugar de um "Olá, (nome)! Como você está
 * hoje?" fixo, a frase muda pelo contexto: quem volta depois de dias, a primeira abertura do dia,
 * a última emoção registrada, o horário e o dia da semana.
 *
 * - Cada frase tem duas linhas: um cumprimento e uma pergunta. `{, nome}` vira ", Ana" (ou some,
 *   sem nome) e `{a emoção}` vira "a alegria", "o tédio"…
 * - Rotação sem repetição recente: as últimas frases ditas ficam no banco local e não voltam
 *   enquanto houver outra do mesmo contexto.
 * - A frase dura um tempo (DURACAO_MS): sair da Home e voltar logo não troca o texto.
 * - Os textos e suas traduções ficam em saudacoesTextos.ts.
 */
import type { Idioma } from '@/i18n';

import { gravarEstado, lerEstado } from './banco';
import { emocaoPorId, type RegistroEmocao } from './emocoes';
import { nomeDaEmocaoNoIdioma } from './nomesEmocoesTextos';
import { saudacoes, type ContextoSaudacao } from './saudacoesTextos';

/** Emoção com artigo, para caber no meio da frase. */
const EMOCAO_NA_FRASE: Record<string, string> = {
  tristeza: 'a tristeza',
  vergonha: 'a vergonha',
  ansioso: 'a ansiedade',
  preocupacao: 'a preocupação',
  repulsa: 'a repulsa',
  nojo: 'o nojo',
  arrependido: 'o arrependimento',
  culpa: 'a culpa',
  tedio: 'o tédio',
  desinteresse: 'o desinteresse',
  deboa: 'a calmaria',
  tranquilidade: 'a tranquilidade',
  alegria: 'a alegria',
  orgulho: 'o orgulho',
  empolgacao: 'a empolgação',
  desejo: 'o desejo',
};

const traducoesPorModelo = new Map(Object.values(saudacoes).flat().map((frase) => [frase['pt-BR'], frase]));

const emocoesNaFrase: Record<Exclude<Idioma, 'pt-BR'>, Partial<Record<string, string>>> = {
  en: {
    tristeza: 'sadness',
    ansioso: 'anxiety',
    preocupacao: 'worry',
    repulsa: 'disgust',
    nojo: 'discomfort',
    arrependido: 'regret',
    tedio: 'boredom',
    deboa: 'ease',
    tranquilidade: 'calm',
    alegria: 'joy',
    orgulho: 'pride',
    empolgacao: 'excitement',
    desejo: 'longing',
  },
  es: {
    tristeza: 'la tristeza',
    ansioso: 'la ansiedad',
    preocupacao: 'la preocupación',
    repulsa: 'el asco',
    nojo: 'la incomodidad',
    arrependido: 'el arrepentimiento',
    tedio: 'el aburrimiento',
    deboa: 'la calma',
    tranquilidade: 'la tranquilidad',
    alegria: 'la alegría',
    orgulho: 'el orgullo',
    empolgacao: 'el entusiasmo',
    desejo: 'el deseo',
  },
};

const emocaoGenerica = { 'pt-BR': 'essa emoção', en: 'that emotion', es: 'esa emoción' } satisfies Record<Idioma, string>;

/** Frase escolhida mais o que for preciso para montá-la. */
export type Saudacao = { modelo: string; emocao?: string };

const CHAVE = 'consi:home:saudacao';
/** Quantas frases ditas por último ficam de fora da próxima escolha. */
const RECENTES = 24;
/** A frase vale por esse tempo: voltar à Home logo depois não troca o texto. */
const DURACAO_MS = 20 * 60 * 1000;
/** Sem abrir o app por esse tempo, a pessoa "voltou". */
const RETORNO_MS = 3 * 24 * 60 * 60 * 1000;
/** A emoção registrada (de hoje) só entra na frase depois desse tempo: logo após, seria repetitivo. */
const EMOCAO_DEPOIS_MS = 45 * 60 * 1000;

type Guardado = {
  recentes: string[];
  ultimaAbertura: number;
  atual?: Saudacao & { em: number };
};

async function ler(): Promise<Guardado> {
  try {
    const bruto = await lerEstado(CHAVE);
    if (bruto) {
      const g = JSON.parse(bruto) as Partial<Guardado>;
      return {
        recentes: Array.isArray(g.recentes) ? g.recentes.filter((x) => typeof x === 'string') : [],
        ultimaAbertura: typeof g.ultimaAbertura === 'number' ? g.ultimaAbertura : 0,
        atual: g.atual && typeof g.atual.modelo === 'string' ? g.atual : undefined,
      };
    }
  } catch {
    // sem banco ou dado corrompido: começa do zero
  }
  return { recentes: [], ultimaAbertura: 0 };
}

/** Frases que dependem do gênero e do número da emoção ("a alegria", "da raiva"). */
const PEDE_ARTIGO = /\{(a|A|da) emoção\}/;

/** A emoção foi renomeada pela pessoa em Ajustes? Aí o artigo não vale: o nome pode ser qualquer coisa. */
function renomeada(id?: string) {
  const e = emocaoPorId(id);
  return !!e && e.nome !== e.nomeOriginal;
}

/** A frase combina com a emoção? Com o nome trocado, só as que não usam artigo. */
export function fraseServe(modelo: string, emocao?: string) {
  return !(PEDE_ARTIGO.test(modelo) && renomeada(emocao));
}

const sortear = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)];

/** Contextos que valem agora, do mais específico para o mais geral. */
function contextos(agora: Date, ultimaAbertura: number, emocao?: RegistroEmocao): ContextoSaudacao[] {
  const r: ContextoSaudacao[] = [];
  if (ultimaAbertura && agora.getTime() - ultimaAbertura >= RETORNO_MS) r.push('retorno');
  if (emocao && EMOCAO_NA_FRASE[emocao.id] && agora.getTime() - emocao.em >= EMOCAO_DEPOIS_MS) r.push('emocao');
  const h = agora.getHours();
  const dia = agora.getDay();
  if (dia === 0 || dia === 6) r.push('fim-de-semana');
  else if (dia === 1 && h < 14) r.push('segunda');
  else if (dia === 5 && h >= 12) r.push('sexta');
  r.push(h < 5 ? 'madrugada' : h < 12 ? 'manha' : h < 18 ? 'tarde' : 'noite');
  r.push('geral');
  return r;
}

/**
 * A saudação desta abertura da Home. `ultimaEmocao` é o check-in mais recente de hoje.
 * Primeira abertura do dia e retorno sempre ganham frase nova; fora isso, a frase dura DURACAO_MS.
 */
export async function saudacaoDaVez(ultimaEmocao?: RegistroEmocao, agora = new Date()): Promise<Saudacao> {
  const g = await ler();
  const t = agora.getTime();
  const primeiraDoDia = !g.ultimaAbertura || new Date(g.ultimaAbertura).toDateString() !== agora.toDateString();

  if (g.atual && !primeiraDoDia && t - g.atual.em < DURACAO_MS && fraseServe(g.atual.modelo, g.atual.emocao)) {
    await gravarEstado(CHAVE, JSON.stringify({ ...g, ultimaAbertura: t })).catch(() => {});
    return g.atual;
  }

  const ctx = contextos(agora, g.ultimaAbertura, ultimaEmocao);
  // Quem volta ou abre pela primeira vez no dia é cumprimentado pelo horário (ou pelo retorno),
  // não pela emoção de antes. Nas outras vezes, um contexto específico ganha de "geral" em 2 de 3.
  const ordem = primeiraDoDia ? ctx.filter((c) => c !== 'emocao') : ctx;
  const escolhido =
    ordem[0] === 'retorno' || ordem[0] === 'emocao' || Math.random() < 2 / 3
      ? ordem[0]
      : sortear(ordem.slice(1));

  // Ainda não ditas há pouco; se todas foram, a dita há mais tempo (nunca a mesma em sequência).
  const emocaoDaFrase = escolhido === 'emocao' ? ultimaEmocao?.id : undefined;
  const pool = saudacoes[escolhido].map((f) => f['pt-BR']).filter((f) => fraseServe(f, emocaoDaFrase));
  const livres = pool.filter((f) => !g.recentes.includes(f));
  const modelo = livres.length
    ? sortear(livres)
    : pool.reduce((a, b) => (g.recentes.indexOf(b) > g.recentes.indexOf(a) ? b : a));
  const s: Saudacao = escolhido === 'emocao' && ultimaEmocao ? { modelo, emocao: ultimaEmocao.id } : { modelo };

  const novo: Guardado = {
    recentes: [modelo, ...g.recentes.filter((f) => f !== modelo)].slice(0, RECENTES),
    ultimaAbertura: t,
    atual: { ...s, em: t },
  };
  await gravarEstado(CHAVE, JSON.stringify(novo)).catch(() => {});
  return s;
}

/** Monta o texto com o nome e a emoção. */
export function textoDaSaudacao({ modelo, emocao }: Saudacao, nome: string, idioma: Idioma = 'pt-BR'): string {
  // Nome trocado em Ajustes (estilo ou nome próprio): entra o nome escolhido, sem artigo,
  // porque não dá para saber o gênero dele.
  const e = emocaoPorId(emocao);
  const trocada = renomeada(emocao);
  // Nome trocado: vai entre aspas, como a pessoa escreveu, sem artigo nem "de" grudado.
  const citada = e ? `“${nomeDaEmocaoNoIdioma(e, idioma)}”` : emocaoGenerica[idioma];
  const nomeNaFrase = idioma === 'pt-BR' ? EMOCAO_NA_FRASE[emocao ?? ''] : emocoesNaFrase[idioma][e?.id ?? ''];
  const comEmocao = trocada ? citada : nomeNaFrase ?? emocaoGenerica[idioma];
  const daEmocao = idioma === 'pt-BR'
    ? (trocada ? `de ${citada}` : comEmocao.replace(/^a /, 'da ').replace(/^o /, 'do '))
    : idioma === 'es'
      ? `de ${comEmocao}`.replace(/^de el /, 'del ')
      : comEmocao;
  const maiuscula = (t: string) => t[0].toUpperCase() + t.slice(1);
  return (traducoesPorModelo.get(modelo)?.[idioma] ?? modelo)
    .replace('{, nome}', nome ? `, ${nome}` : '')
    .replace('{“Emoção”}', maiuscula(citada))
    .replace('{“emoção”}', citada)
    .replace('{A emoção}', maiuscula(comEmocao))
    .replace('{a emoção}', comEmocao)
    .replace('{da emoção}', daEmocao);
}

/** Para testes e para a contagem da issue (60+). */
export const TOTAL_SAUDACOES = Object.values(saudacoes).reduce((n, l) => n + l.length, 0);
