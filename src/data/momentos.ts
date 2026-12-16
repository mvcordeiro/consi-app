/**
 * Momentos do Diário (Figma: seção "4 - Diário final", 760:7273).
 *
 * Um momento é um check-in de emoção com o que a pessoa quiser juntar: texto, trechos
 * destacados, marcadores, áudio e fotos. Os check-ins da Home e da Pausa também são
 * momentos (sem texto): tudo fica numa lista só, guardada no aparelho.
 * Ficam nas tabelas `momentos` e `anexos` do banco local criptografado (ver banco.ts).
 */
import { useSyncExternalStore } from 'react';

import { gravarEstado, lerEstado, lerMomentos, sincronizarMomentos } from './banco';
import { idEmocaoAtual } from './nomesEmocoes';
import type { Idioma } from '@/i18n';

export type Anexo =
  | { tipo: 'audio'; uri: string; /** segundos */ duracao: number }
  | { tipo: 'foto'; uri: string };

/** Trecho destacado do texto (índices de caractere, fim exclusivo). */
export type Destaque = { inicio: number; fim: number };

/**
 * 'hobby': nota ou emoção registradas ao finalizar uma atividade dos Hobbies.
 * 'widget': check-in feito pelo widget grande da tela inicial (consi://registrar).
 */
export type OrigemMomento = 'home' | 'pausa' | 'diario' | 'hobby' | 'widget';

export type Momento = {
  /** Id da emoção (ver data/emocoes.ts). */
  id: string;
  /** Instante do momento, em ms. Também é o identificador do momento. */
  em: number;
  texto?: string;
  destaques?: Destaque[];
  marcadores?: Marcador[];
  anexos?: Anexo[];
  origem?: OrigemMomento;
  /** A pergunta ("prompt") da Página de hoje que a pessoa respondeu. */
  pergunta?: string;
  /** Última edição do texto. */
  editadoEm?: number;
};

export const MARCADOR_PAUSA = 'Depois de uma pausa';

/** Strings antigas e marcadores criados pela pessoa permanecem literais. */
export type Marcador = string | { tipo: 'sugerido'; id: IdMarcador };
export type IdMarcador = 'trabalho' | 'casa' | 'familia' | 'amigos' | 'estudo' | 'onibus' | 'antesDormir' | 'pausa';

const NOMES_MARCADORES: Record<IdMarcador, Record<Idioma, string>> = {
  trabalho: { 'pt-BR': 'Trabalho', en: 'Work', es: 'Trabajo' },
  casa: { 'pt-BR': 'Casa', en: 'Home', es: 'Casa' },
  familia: { 'pt-BR': 'Família', en: 'Family', es: 'Familia' },
  amigos: { 'pt-BR': 'Amigos', en: 'Friends', es: 'Amigos' },
  estudo: { 'pt-BR': 'Estudo', en: 'Study', es: 'Estudio' },
  onibus: { 'pt-BR': 'Ônibus', en: 'Bus', es: 'Autobús' },
  antesDormir: { 'pt-BR': 'Antes de dormir', en: 'Before bed', es: 'Antes de dormir' },
  pausa: { 'pt-BR': MARCADOR_PAUSA, en: 'After a break', es: 'Después de una pausa' },
};

export const MARCADORES_SUGERIDOS: Marcador[] = (Object.keys(NOMES_MARCADORES) as IdMarcador[])
  .map((id) => ({ tipo: 'sugerido', id }));

export function chaveMarcador(m: Marcador): string {
  return JSON.stringify(typeof m === 'string' ? ['literal', m] : [m.tipo, m.id]);
}

export function nomeMarcador(m: Marcador, idioma: Idioma): string {
  return typeof m === 'string' ? m : NOMES_MARCADORES[m.id]?.[idioma] ?? m.id;
}

export function marcadoresUnicos(marcadores: Marcador[]): Marcador[] {
  return [...new Map(marcadores.map((m) => [chaveMarcador(m), m])).values()];
}

const CHAVE_SEMENTE = 'consi:diario:exemplos';

// ─── Armazenamento com aviso a quem estiver ouvindo ─────────────────────────
let lista: Momento[] = [];
let carregou = false;
/** A última leitura falhou: a lista vazia não quer dizer Diário vazio. */
let falhouLeitura = false;
let carregando: Promise<Momento[]> | null = null;
const ouvintes = new Set<() => void>();

const ordenar = (l: Momento[]) => [...l].sort((a, b) => b.em - a.em);

function avisar() {
  ouvintes.forEach((f) => f());
}

let fila: Promise<unknown> = Promise.resolve();

function lerLista(): Promise<Momento[]> {
  if (carregou) return Promise.resolve(lista);
  carregando ??= (async () => {
    const salvos = (await lerMomentos()).map(comIdAtual);
    const limpar = (await lerEstado(CHAVE_SEMENTE).catch(() => null)) === '1';
    const atuais = limpar ? salvos.filter((m) => !ehExemplo(m)) : salvos;
    if (limpar) {
      await sincronizarMomentos(salvos, atuais);
      await gravarEstado(CHAVE_SEMENTE, 'removidos').catch(() => {});
    }
    lista = ordenar(atuais);
    carregou = true;
    falhouLeitura = false;
    avisar();
    return lista;
  })().catch((erro) => {
    falhouLeitura = true;
    avisar();
    throw erro;
  }).finally(() => {
    carregando = null;
  });
  return carregando;
}

/** Lê os momentos para exibição. Uma leitura malsucedida pode ser tentada de novo. */
export function carregarMomentos(): Promise<Momento[]> {
  return lerLista().catch(() => lista);
}

function comIdAtual(m: Momento): Momento {
  const id = idEmocaoAtual(m.id);
  return id === m.id ? m : { ...m, id };
}

function mudar(f: (l: Momento[]) => Momento[]) {
  const operacao = fila.then(async () => {
    const antes = await lerLista();
    const depois = ordenar(f(antes));
    await sincronizarMomentos(antes, depois);
    lista = depois;
    avisar();
    return depois;
  });
  fila = operacao.catch(() => {});
  return operacao;
}

/** Todos os momentos, do mais recente para o mais antigo. Atualiza sozinho. */
export function useMomentos(): Momento[] {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      if (!carregou) carregarMomentos();
      return () => ouvintes.delete(f);
    },
    () => lista,
    () => lista,
  );
}

/** true quando os momentos não puderam ser lidos. Atualiza sozinho. */
export function useFalhaLeitura(): boolean {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => falhouLeitura,
    () => falhouLeitura,
  );
}

/** Tenta ler os momentos de novo depois de uma falha. */
export const tentarLerDeNovo = () => carregarMomentos();

export const momentoPorEm = (em?: number | string | null) => {
  const n = Number(em);
  return lista.find((m) => m.em === n);
};

export async function adicionarMomento(m: Omit<Momento, 'em'> & { em?: number }): Promise<Momento> {
  let em = m.em ?? Date.now();
  const salvos = await mudar((l) => {
    while (l.some((x) => x.em === em)) em += 1;
    return [{ ...m, em }, ...l];
  });
  return salvos.find((x) => x.em === em)!;
}

/** Quando o horário de um momento muda, o instante antigo aponta para o novo. */
const renomes = new Map<number, number>();

/** O instante atual de um momento que pode ter mudado de horário (telas abertas pelo antigo). */
export function emAtual(em: number) {
  let atual = em;
  for (let i = 0; i < 20 && renomes.has(atual); i++) atual = renomes.get(atual)!;
  return atual;
}

/** Junta `mudancas` no momento `em`. Trocar `em` (outro horário) também é permitido. */
export async function atualizarMomento(em: number, mudancas: Partial<Momento>) {
  const salvos = await mudar((l) => {
    if (!l.some((m) => m.em === em)) throw new Error('Momento não encontrado');
    if (mudancas.em !== undefined && mudancas.em !== em && l.some((m) => m.em === mudancas.em)) {
      throw new Error('Já existe um momento nesse horário');
    }
    return l.map((m) => (m.em === em ? { ...m, ...mudancas } : m));
  });
  if (mudancas.em !== undefined && mudancas.em !== em) {
    renomes.set(em, mudancas.em);
    renomes.delete(mudancas.em);
  }
  return salvos;
}

export const apagarMomento = (em: number) => mudar((l) => l.filter((m) => m.em !== em));

/** Devolve um momento apagado (o "Desfazer"). */
export async function restaurarMomento(m: Momento) {
  const salvos = await mudar((l) => [...l.filter((x) => x.em !== m.em), m]);
  renomes.delete(m.em);
  return salvos;
}

// ─── Datas ──────────────────────────────────────────────────────────────────
export const DIAS_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const DIAS_CURTOS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
export const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "2026-11-18" — identifica um dia no fuso do aparelho. */
export function chaveDia(d: Date | number) {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}

export function dataDaChave(chave: string) {
  const [a, m, d] = chave.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export const mesmoDiaQue = (a: Date | number, b: Date | number) => chaveDia(a) === chaveDia(b);

/** "Quarta, 18" */
export const diaCurto = (d: Date) => `${maiuscula(DIAS_SEMANA[d.getDay()])}, ${d.getDate()}`;
/** "Quarta, 18 de novembro" */
export const diaLongo = (d: Date) => `${diaCurto(d)} de ${MESES[d.getMonth()]}`;
export const nomeMes = (mes: number) => maiuscula(MESES[mes]);

export function hora(em: number) {
  const d = new Date(em);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Diferença em dias de calendário entre `d` e hoje (0 = hoje, 1 = ontem…). */
export function diasAtras(d: Date | number, agora = new Date()) {
  const a = new Date(agora);
  a.setHours(0, 0, 0, 0);
  const b = new Date(d);
  b.setHours(0, 0, 0, 0);
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

/** "hoje, 16:40" · "ontem, 09:10" · "12 nov, 21:00" */
export function quando(em: number) {
  const n = diasAtras(em);
  const d = new Date(em);
  const dia = n === 0 ? 'hoje' : n === 1 ? 'ontem' : `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
  return `${dia}, ${hora(em)}`;
}

/** "editado agora" · "editado há 5 min" · "editado às 14:02" · "editado em 12 nov" */
export function editado(em?: number) {
  if (!em) return 'sem edições';
  const min = Math.floor((Date.now() - em) / 60000);
  if (min < 1) return 'editado agora';
  if (min < 60) return `editado há ${min} min`;
  if (diasAtras(em) === 0) return `editado às ${hora(em)}`;
  const d = new Date(em);
  return `editado em ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
}

/** Quantas emoções um dia mostra na linha do tempo e no dia aberto (a central + 4 em volta). */
export const EMOCOES_POR_DIA = 5;

/**
 * As emoções de um dia, sem repetir, na ordem em que aparecem nos aglomerados:
 * 1ª (a central) = a mais repetida; se nenhuma se repete (ou há empate), a mais recente.
 * Depois as outras, das mais repetidas para as menos, e no empate as mais recentes.
 * `momentos` vem do mais recente para o mais antigo (como useMomentos).
 */
export function emocoesDoDia(momentos: Momento[], limite = EMOCOES_POR_DIA) {
  const conta = new Map<string, number>();
  const recencia = new Map<string, number>();
  momentos.forEach((m, i) => {
    conta.set(m.id, (conta.get(m.id) ?? 0) + 1);
    if (!recencia.has(m.id)) recencia.set(m.id, i);
  });
  return [...conta.keys()]
    .sort((a, b) => conta.get(b)! - conta.get(a)! || recencia.get(a)! - recencia.get(b)!)
    .slice(0, limite);
}

/** A emoção que mais aparece no dia (empate: a mais recente). */
export function maisSentida(momentos: Momento[]) {
  return emocoesDoDia(momentos, 1)[0] ?? null;
}

export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export const temAudio = (m: Momento) => !!m.anexos?.some((a) => a.tipo === 'audio');
export const temFoto = (m: Momento) => !!m.anexos?.some((a) => a.tipo === 'foto');

/** "1 áudio · 2 fotos" (vazio sem anexos). */
export function resumoAnexos(anexos: Anexo[] = []) {
  const a = anexos.filter((x) => x.tipo === 'audio').length;
  const f = anexos.filter((x) => x.tipo === 'foto').length;
  return [a ? plural(a, 'áudio', 'áudios') : '', f ? plural(f, 'foto', 'fotos') : ''].filter(Boolean).join(' · ');
}

// ─── Busca ──────────────────────────────────────────────────────────────────
/** Sem acento e em minúsculas, para a busca achar "onibus" em "ônibus". */
export const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Onde o termo aparece no texto (índices no texto original). */
export function acharTermo(texto: string, termo: string) {
  const i = normalizar(texto).indexOf(normalizar(termo));
  return i < 0 ? null : { inicio: i, fim: i + termo.length };
}

// ─── Perguntas ──────────────────────────────────────────────────────────────
/** O texto de apoio do campo, por emoção ("O que trouxe essa alegria?"). */
export const PERGUNTA_DA_EMOCAO: Record<string, string> = {
  tristeza: 'O que está pesando agora?',
  vergonha: 'O que aconteceu? Pode escrever sem pressa.',
  ansioso: 'O que está te deixando ansioso?',
  preocupacao: 'Com o que você está preocupado?',
  repulsa: 'O que te causou repulsa?',
  nojo: 'O que te deu nojo?',
  arrependido: 'Do que você se arrependeu?',
  culpa: 'O que está pesando na consciência?',
  tedio: 'Onde você estava quando bateu o tédio?',
  desinteresse: 'O que deixou de fazer sentido agora?',
  deboa: 'O que deixou o dia assim, de boa?',
  tranquilidade: 'O que te trouxe essa calma?',
  alegria: 'O que trouxe essa alegria?',
  empolgacao: 'O que te deixou empolgado?',
};

// ─── Exemplos antigos (só para removê-los) ──────────────────────────────────
/**
 * Os momentos de exemplo que as versões do protótipo gravavam: [emoção, hora, minuto, texto].
 * Um momento salvo com a mesma emoção, horário exato e texto, nunca editado, é um desses exemplos.
 */
const EXEMPLOS_ANTIGOS: [string, number, number, string?][] = [
  ['esperanca', 8, 20, 'Acordei e não olhei o celular primeiro. Fiz café com calma.'],
  ['tedio', 13, 5, 'Fila do restaurante. Abri o celular três vezes sem motivo nenhum.'],
  ['tristeza', 9, 40, 'Manhã pesada. Foi bom conseguir colocar em palavras o que estava me incomodando.'],
  ['satisfeito', 22, 10, 'Li vinte páginas antes de dormir, sem conferir mensagens.'],
  ['satisfeito', 12, 30, 'Almoço sem celular. O que fez a tarde render tanto? Acho que foi a pausa no meio do dia.'],
  ['esperanca', 18, 15],
  ['medo', 7, 50, 'Reunião importante amanhã. To tentando dar um nome pra isso que estou sentindo.'],
  ['alegria', 16, 40, 'Queria só ver a hora. Acabei lendo notícias e o ônibus já tinha passado do meu ponto. Pelo menos ri da situação.'],
  ['tedio', 20, 0],
  ['orgulho', 11, 20, 'Terminei o relatório que vinha adiando há duas semanas.'],
  ['admiracao', 19, 45, 'Minha irmã tocou violão no jantar. Fazia tempo que eu não prestava atenção nela assim.'],
  ['tristeza', 8, 5, 'Perdi o ônibus de novo olhando o celular na parada.'],
  ['raiva', 21, 30, 'Discussão boba no grupo da família. Saí do app antes de responder no impulso.'],
  ['fascinacao', 7, 55, 'No ônibus deixei o celular no bolso e reparei na cidade. Tinha um ipê florido que eu nunca tinha visto.'],
  ['satisfeito', 15, 10, 'Tarde de estudo sem notificações. Rendeu.'],
  ['vergonha', 23, 0, 'Fiquei rolando a tela até tarde de novo.'],
];
const chaveExemplo = (id: string, h: number, min: number, texto?: string) => `${id}|${h}:${min}|${texto ?? ''}`;
const assinaturas = new Set(EXEMPLOS_ANTIGOS.map(([id, h, min, t]) => chaveExemplo(id, h, min, t)));

function ehExemplo(m: Momento) {
  const d = new Date(m.em);
  if (d.getSeconds() !== 0 || d.getMilliseconds() !== 0 || m.editadoEm || m.anexos?.length) return false;
  return assinaturas.has(chaveExemplo(m.id, d.getHours(), d.getMinutes(), m.texto));
}
