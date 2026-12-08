/**
 * Tela de pausa (Figma: seção "01.1 · PAUSA", nó 700:7576). A mensagem e o tempo de espera
 * vêm da regra do grupo do app que a pessoa tentou abrir (ver gruposHome.ts).
 */

import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { ConsiPausa } from '../../modules/consi-pausa';
import {
  completarResistencia,
  gravarEstado,
  inserirPausa,
  inserirResistencia,
  lerEstado,
  listarPausas,
  listarResistencias,
  type PausaGravada,
  type ResistenciaGravada,
} from './banco';
import { DIAS_GUARDADOS, inicioDoDia } from './emocoes';
import { appPorId, grupoNovo, type Grupo } from './gruposHome';

/**
 * A regra que vale para a pausa: o grupo pedido, o do app ou, por fim, uma pausa padrão
 * ("Apenas pausar"; o antigo grupo "Livre" não existe mais).
 * `grupos` vem de useGrupos(), para a tela acompanhar quando o armazenamento termina de carregar.
 */
const GRUPO_PADRAO: Grupo = { ...grupoNovo(), id: 'padrao', modo: 'apenas-pausar' };

export function regraDaPausa(grupos: Grupo[], params: { grupo?: string; app?: string }) {
  const app = params.app ? appPorId(params.app)?.nome : undefined;
  const grupo =
    grupos.find((g) => g.id === params.grupo) ??
    (params.app ? grupos.find((g) => g.apps.includes(params.app!)) : undefined) ??
    GRUPO_PADRAO;
  return { grupo, app };
}

/**
 * Depois da pausa, "Quanto tempo você precisa?" só faz sentido no "Apenas pausar": no
 * "Cuidar tempo" (quando ignorar o lembrete leva à pausa) o grupo já tem o próprio intervalo.
 * PROVISÓRIO (pedido do produto, para testes): aparece sempre. Depois, voltar a depender do grupo:
 *   return g.modo === 'apenas-pausar';
 */
export const perguntaTempoNoApp = (g: Grupo) => true;

// ─── "Dessa vez não abro" ───────────────────────────────────────────────────
/**
 * Uma escolha na pausa de não abrir o app (ou de sair dele).
 * - `depoisDeUsar`: a pessoa já estava usando o app (o tempo liberado acabou, ou é o "Cuidar
 *   tempo", em que a pausa sempre vem depois de um tempo no app) e escolheu parar.
 * - `checkinEm`: o check-in feito na mesma pausa (antes ou logo depois da escolha).
 * - `hobby`: o hobby explorado no lugar do app.
 */
export type Resistencia = ResistenciaGravada;

/**
 * Registra que a pessoa desistiu de abrir (ou de continuar usando) o app na pausa.
 * Devolve o instante do registro, para ligar depois o check-in feito em seguida.
 */
export async function registrarResistencia(r: Omit<Resistencia, 'em'>): Promise<number | null> {
  const em = Date.now();
  try {
    await inserirResistencia({ ...r, em });
    return em;
  } catch {
    // sem armazenamento, o registro vale só para esta sessão
    return null;
  }
}

/** Liga a escolha ao check-in feito logo depois, na mesma pausa. */
export async function ligarCheckin(resistenciaEm: number | null, checkinEm: number | null) {
  if (!resistenciaEm || !checkinEm) return;
  await completarResistencia(resistenciaEm, { checkinEm }).catch(() => {});
}

/** As escolhas de não abrir dos últimos 7 dias (para "Sua semana"). */
export async function resistenciasDaSemana(): Promise<Resistencia[]> {
  try {
    return await listarResistencias(inicioDoDia(DIAS_GUARDADOS - 1).getTime());
  } catch {
    return [];
  }
}

// ─── Desfechos: como cada pausa terminou (para as Reflexões) ────────────────
/** Por quantos dias os desfechos ficam guardados no aparelho. */
export const DIAS_DESFECHOS = 30;

export type DesfechoGravado = PausaGravada;

/** Grava como a pausa terminou. Nunca falha: sem armazenamento, só não entra nas Reflexões. */
export async function registrarDesfecho(p: Omit<PausaGravada, 'em'>) {
  try {
    await inserirPausa({ ...p, em: Date.now() }, DIAS_DESFECHOS);
  } catch {
    // sem banco (web/teste)
  }
  avisarDesfechos();
}

/** Os desfechos dos últimos 30 dias, do mais recente para o mais antigo. */
export async function desfechosGuardados(): Promise<PausaGravada[]> {
  try {
    return await listarPausas(inicioDoDia(DIAS_DESFECHOS - 1).getTime());
  } catch {
    return [];
  }
}

const ouvintesDesfechos = new Set<() => void>();
const avisarDesfechos = () => ouvintesDesfechos.forEach((o) => o());

/** Os desfechos guardados, recarregados a cada pausa nova. */
export function useDesfechos(): PausaGravada[] | null {
  const [lista, setLista] = useState<PausaGravada[] | null>(null);
  useEffect(() => {
    let vivo = true;
    const carregar = () => desfechosGuardados().then((l) => vivo && setLista(l));
    carregar();
    ouvintesDesfechos.add(carregar);
    return () => {
      vivo = false;
      ouvintesDesfechos.delete(carregar);
    };
  }, []);
  return lista;
}

// ─── Liberações: saber se a pausa chegou depois de um tempo no app ──────────
const CHAVE_LIBERACOES = 'consi:pausa:liberacoes';
/** Folga depois do fim do tempo liberado em que a pausa ainda conta como "depois de usar". */
const FOLGA_MS = 3 * 60_000;

type Liberacoes = Record<string, { em: number; ate: number }>;

async function lerLiberacoes(): Promise<Liberacoes> {
  try {
    return JSON.parse((await lerEstado(CHAVE_LIBERACOES)) ?? '{}') as Liberacoes;
  } catch {
    return {};
  }
}

/** A pessoa escolheu "Quanto tempo você precisa?" e foi para o app: guarda até quando ele está liberado. */
export async function marcarLiberacao(app: string | undefined, minutos: number) {
  if (!app || minutos <= 0) return;
  const agora = Date.now();
  const l = await lerLiberacoes();
  l[app] = { em: agora, ate: agora + minutos * 60_000 };
  await gravarEstado(CHAVE_LIBERACOES, JSON.stringify(l)).catch(() => {});
}

/**
 * A pausa veio depois de a pessoa já ter usado o app? Sempre no "Cuidar tempo" (a pausa só
 * chega depois de um tempo no app); no "Apenas pausar", quando o tempo liberado para esse app
 * acabou agora há pouco. Só vale para a pausa aberta pelo vigia.
 */
export async function pausaDepoisDeUsar(g: Grupo, app: string | undefined, doVigia: boolean) {
  if (!doVigia) return false;
  if (g.modo === 'cuidar-tempo') return true;
  if (!app) return false;
  const lib = (await lerLiberacoes())[app];
  const agora = Date.now();
  return !!lib && agora >= lib.em && agora <= lib.ate + FOLGA_MS;
}

// ─── Bloqueio depois do "Dessa vez não abro" (só no APK Android) ───────────
/**
 * Depois de escolher não abrir (ou de sair do app na pausa), o app fica fechado por alguns
 * minutos: tentar abrir de novo mostra a pausa sem a opção de continuar. Ligado por padrão
 * (5 minutos); a pessoa desliga ou muda o tempo em Ajustes → Pausa e lembretes.
 */
export type Bloqueio = { ligado: boolean; minutos: number };

const CHAVE_BLOQUEIO = 'consi:pausa:bloqueio';
export const BLOQUEIO_PADRAO: Bloqueio = { ligado: true, minutos: 5 };
export const BLOQUEIO_MIN = 1;
export const BLOQUEIO_MAX = 120;

let bloqueioAtual: Bloqueio | null = null;
const ouvintesBloqueio = new Set<(b: Bloqueio) => void>();

export async function lerBloqueio(): Promise<Bloqueio> {
  if (bloqueioAtual) return bloqueioAtual;
  try {
    const bruto = await lerEstado(CHAVE_BLOQUEIO);
    bloqueioAtual = { ...BLOQUEIO_PADRAO, ...(bruto ? (JSON.parse(bruto) as Partial<Bloqueio>) : {}) };
  } catch {
    bloqueioAtual = BLOQUEIO_PADRAO;
  }
  return bloqueioAtual;
}

export async function gravarBloqueio(b: Bloqueio) {
  const novo = { ligado: b.ligado, minutos: Math.min(BLOQUEIO_MAX, Math.max(BLOQUEIO_MIN, Math.round(b.minutos))) };
  bloqueioAtual = novo;
  ouvintesBloqueio.forEach((f) => f(novo));
  await gravarEstado(CHAVE_BLOQUEIO, JSON.stringify(novo)).catch(() => {});
}

export function useBloqueio(): Bloqueio {
  const [b, setB] = useState<Bloqueio>(bloqueioAtual ?? BLOQUEIO_PADRAO);
  useEffect(() => {
    let vivo = true;
    lerBloqueio().then((x) => vivo && setB(x));
    ouvintesBloqueio.add(setB);
    return () => {
      vivo = false;
      ouvintesBloqueio.delete(setB);
    };
  }, []);
  return b;
}

/** Depois do "não abro" numa pausa do vigia: fecha o app pelo tempo escolhido (se ligado). */
export async function bloquearDepoisDeNaoAbrir(app: string | undefined): Promise<boolean> {
  if (!app || !ConsiPausa?.bloquear) return false;
  const b = await lerBloqueio();
  if (!b.ligado) return false;
  try {
    ConsiPausa.bloquear(app, b.minutos);
    return true;
  } catch {
    // sem o bloqueio, a pausa segue como antes
    return false;
  }
}

/**
 * O bloqueio nativo também tira o Consi da frente (vai para a tela inicial do celular). Para a
 * pessoa ver a tela de "não abri" e o check-in antes disso, o bloqueio fica guardado e só é
 * aplicado quando a pausa termina (`aplicarBloqueioAdiado`) ou quando o Consi sai da frente
 * (ex.: depois de explorar um hobby ou escrever no Diário).
 */
let bloqueioAdiado: string | null = null;
let ouvinteAppState: { remove: () => void } | null = null;

export function adiarBloqueio(app: string | undefined) {
  if (!app) return;
  bloqueioAdiado = app;
  ouvinteAppState ??= AppState.addEventListener('change', (estado) => {
    if (estado === 'background') void aplicarBloqueioAdiado();
  });
}

/** Aplica o bloqueio guardado (se houver). Devolve true se o bloqueio nativo rodou (e já levou à tela inicial). */
export async function aplicarBloqueioAdiado(): Promise<boolean> {
  const app = bloqueioAdiado;
  bloqueioAdiado = null;
  ouvinteAppState?.remove();
  ouvinteAppState = null;
  if (!app) return false;
  return bloquearDepoisDeNaoAbrir(app);
}

/** Até quando o app está bloqueado (epoch ms; 0 = não está). */
export function bloqueadoAte(app: string | undefined): number {
  if (!app || !ConsiPausa?.bloqueadoAte) return 0;
  try {
    return ConsiPausa.bloqueadoAte(app);
  } catch {
    return 0;
  }
}

/**
 * Sair da pausa aberta pelo vigia: para a tela inicial do celular, não a do Consi (a pessoa
 * estava tentando abrir outro app). Devolve false sem o módulo (APK antigo, web, iPhone).
 */
export function irParaInicioDoCelular(): boolean {
  try {
    return ConsiPausa?.irParaInicio?.() ?? false;
  } catch {
    return false;
  }
}

// ─── Tempo fixo por app ─────────────────────────────────────────────────────
/**
 * Em vez de escolher na roda a cada pausa, a pessoa pode deixar um tempo fixo para um app
 * (Ajustes → Grupos de aplicativos → app). Com ele, "Continuar" já abre o app por esse tempo.
 */
const CHAVE_TEMPO_FIXO = 'consi:pausa:tempo-fixo:v1';
export const TEMPOS_FIXOS = [1, 3, 5, 10, 15, 20, 30, 45, 60];
let temposFixos: Record<string, number> | null = null;
const ouvintesTempo = new Set<(t: Record<string, number>) => void>();

export async function lerTemposFixos(): Promise<Record<string, number>> {
  if (temposFixos) return temposFixos;
  try {
    const bruto = await lerEstado(CHAVE_TEMPO_FIXO);
    temposFixos = bruto ? (JSON.parse(bruto) as Record<string, number>) : {};
  } catch {
    temposFixos = {};
  }
  return temposFixos;
}

/** Grava (ou, com `null`, tira) o tempo fixo de um app. */
export async function gravarTempoFixo(app: string, minutos: number | null) {
  const atual = { ...(await lerTemposFixos()) };
  if (minutos && minutos > 0) atual[app] = Math.round(minutos);
  else delete atual[app];
  temposFixos = atual;
  ouvintesTempo.forEach((f) => f(atual));
  await gravarEstado(CHAVE_TEMPO_FIXO, JSON.stringify(atual)).catch(() => {});
}

export function useTemposFixos(): Record<string, number> {
  const [t, setT] = useState<Record<string, number>>(temposFixos ?? {});
  useEffect(() => {
    let vivo = true;
    lerTemposFixos().then((x) => vivo && setT(x));
    ouvintesTempo.add(setT);
    return () => {
      vivo = false;
      ouvintesTempo.delete(setT);
    };
  }, []);
  return t;
}

// ─── Explicação do bloqueio ─────────────────────────────────────────────────
/**
 * O texto que explica o bloqueio embaixo de "Dessa vez não abro" só aparece na primeira pausa
 * em que ele vale; depois fica gravado como visto e não volta.
 */
const CHAVE_EXPLICOU_BLOQUEIO = 'consi:pausa:explicou-bloqueio:v1';

export function useExplicarBloqueio(vale: boolean): boolean {
  const [mostrar, setMostrar] = useState(false);
  useEffect(() => {
    if (!vale) return;
    let vivo = true;
    lerEstado(CHAVE_EXPLICOU_BLOQUEIO)
      .then((visto) => {
        if (!vivo || visto) return;
        setMostrar(true);
        gravarEstado(CHAVE_EXPLICOU_BLOQUEIO, '1').catch(() => {});
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [vale]);
  return mostrar;
}
