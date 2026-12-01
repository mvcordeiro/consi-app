import { idEmocaoAtual } from '@/data/nomesEmocoes';

import type { Modo } from './tokens';

type CorPorModo = Record<Modo, string>;

export type ReceitaFundo = {
  gradiente: readonly { parada: number; cor: CorPorModo }[];
  manchas: readonly {
    x: number;
    y: number;
    largura: number;
    altura: number;
    desfoque: number;
    opacidade: number;
    cor: CorPorModo;
  }[];
};

/** Receitas Light e Dark do Design System, com geometria de referência de 390 × 844. */
export const fundos = {
  splash: {
    gradiente: [
      { parada: 0, cor: { light: '#e9dced', dark: '#68537f' } },
      { parada: 0.4, cor: { light: '#d2d4e0', dark: '#394262' } },
      { parada: 0.7, cor: { light: '#c5c6ca', dark: '#1c2434' } },
      { parada: 1, cor: { light: '#c0bebf', dark: '#12141c' } },
    ],
    manchas: [
      { x: -40, y: -40, largura: 470, altura: 380, desfoque: 140, opacidade: 0.6, cor: { light: '#eee1f0', dark: '#735e84' } },
      { x: -43, y: 376, largura: 210, altura: 126, desfoque: 140, opacidade: 0.9, cor: { light: '#fbd8c3', dark: '#904a26' } },
      { x: 300, y: 520, largura: 70, altura: 48, desfoque: 79, opacidade: 0.8, cor: { light: '#fbe0c7', dark: '#905b2d' } },
      { x: 33, y: 688, largura: 225, altura: 180, desfoque: 385, opacidade: 0.75, cor: { light: '#fbd0c2', dark: '#903923' } },
    ],
  },
  onboarding: {
    gradiente: [
      { parada: 0, cor: { light: '#cbd4d8', dark: '#294252' } },
      { parada: 0.3, cor: { light: '#cad4d6', dark: '#28424e' } },
      { parada: 0.42, cor: { light: '#c6cbce', dark: '#1e303d' } },
      { parada: 0.5, cor: { light: '#bfcbcc', dark: '#102e39' } },
      { parada: 0.68, cor: { light: '#bfc5c6', dark: '#0f222c' } },
      { parada: 1, cor: { light: '#bdbfc0', dark: '#0c161e' } },
    ],
    manchas: [
      { x: 40, y: 220, largura: 320, altura: 260, desfoque: 120, opacidade: 0.55, cor: { light: '#d3e0e1', dark: '#3b5b65' } },
      { x: 110, y: 560, largura: 180, altura: 120, desfoque: 90, opacidade: 0.55, cor: { light: '#e8c8c6', dark: '#66282c' } },
      { x: -60, y: 620, largura: 520, altura: 300, desfoque: 100, opacidade: 0.8, cor: { light: '#bec0c1', dark: '#0e1821' } },
    ],
  },
  home: {
    gradiente: [
      { parada: 0, cor: { light: '#dbdbe3', dark: '#4b5169' } },
      { parada: 0.35, cor: { light: '#d8e0de', dark: '#455b5d' } },
      { parada: 0.72, cor: { light: '#cdd1d5', dark: '#2e3b4c' } },
      { parada: 1, cor: { light: '#c3c5c9', dark: '#182331' } },
    ],
    manchas: [
      { x: 30, y: 180, largura: 330, altura: 260, desfoque: 120, opacidade: 0.54, cor: { light: '#dde6e4', dark: '#50686a' } },
      { x: 70, y: 510, largura: 240, altura: 145, desfoque: 100, opacidade: 0.44, cor: { light: '#eddad6', dark: '#714e4c' } },
    ],
  },
  pausa: {
    gradiente: [
      { parada: 0, cor: { light: '#d4dcda', dark: '#3d5456' } },
      { parada: 0.46, cor: { light: '#cdd5d5', dark: '#2d434c' } },
      { parada: 0.72, cor: { light: '#c8ccce', dark: '#22323c' } },
      { parada: 1, cor: { light: '#c1c4c5', dark: '#13202a' } },
    ],
    manchas: [
      { x: 12, y: 180, largura: 365, altura: 300, desfoque: 145, opacidade: 0.53, cor: { light: '#dee6e0', dark: '#516962' } },
      { x: 90, y: 530, largura: 280, altura: 190, desfoque: 112, opacidade: 0.4, cor: { light: '#cfd9df', dark: '#314c5f' } },
    ],
  },
  hobbies: {
    gradiente: [
      { parada: 0, cor: { light: '#e6ded6', dark: '#62574e' } },
      { parada: 0.42, cor: { light: '#dddfd7', dark: '#4f584f' } },
      { parada: 0.72, cor: { light: '#d2d7d3', dark: '#384846' } },
      { parada: 1, cor: { light: '#c6c8c7', dark: '#1e292d' } },
    ],
    manchas: [
      { x: 18, y: 215, largura: 340, altura: 235, desfoque: 110, opacidade: 0.53, cor: { light: '#f4e5d7', dark: '#81664e' } },
      { x: 65, y: 505, largura: 280, altura: 180, desfoque: 106, opacidade: 0.45, cor: { light: '#d9dfdb', dark: '#465a57' } },
    ],
  },
  diario: {
    gradiente: [
      { parada: 0, cor: { light: '#e4dee2', dark: '#5f5666' } },
      { parada: 0.4, cor: { light: '#ded9df', dark: '#524d61' } },
      { parada: 0.72, cor: { light: '#d2d2d7', dark: '#393d4f' } },
      { parada: 1, cor: { light: '#c6c6c9', dark: '#1f2432' } },
    ],
    manchas: [
      { x: 40, y: 196, largura: 338, altura: 242, desfoque: 125, opacidade: 0.54, cor: { light: '#eee0e1', dark: '#745c65' } },
      { x: -15, y: 510, largura: 290, altura: 190, desfoque: 102, opacidade: 0.43, cor: { light: '#d7dae4', dark: '#434f6b' } },
    ],
  },
  ajustes: {
    gradiente: [
      { parada: 0, cor: { light: '#dee1e2', dark: '#515e66' } },
      { parada: 0.45, cor: { light: '#d5d8da', dark: '#3d4b55' } },
      { parada: 0.76, cor: { light: '#ced1d3', dark: '#303c47' } },
      { parada: 1, cor: { light: '#c8c9ca', dark: '#222a34' } },
    ],
    manchas: [
      { x: 58, y: 245, largura: 300, altura: 245, desfoque: 120, opacidade: 0.48, cor: { light: '#e5e7e2', dark: '#606b67' } },
      { x: -28, y: 520, largura: 350, altura: 226, desfoque: 113, opacidade: 0.4, cor: { light: '#d5d9e0', dark: '#3d4c63' } },
    ],
  },
  'emocao/fria': {
    gradiente: [
      { parada: 0, cor: { light: '#d6e9fa', dark: '#304f83' } },
      { parada: 0.3, cor: { light: '#c1dcf7', dark: '#294978' } },
      { parada: 0.42, cor: { light: '#b3cff1', dark: '#254271' } },
      { parada: 0.5, cor: { light: '#a9c7ec', dark: '#20375d' } },
      { parada: 0.68, cor: { light: '#a3bfdf', dark: '#192a4e' } },
      { parada: 1, cor: { light: '#b0c9e8', dark: '#14223d' } },
    ],
    manchas: [
      { x: 40, y: 220, largura: 320, altura: 260, desfoque: 120, opacidade: 0.55, cor: { light: '#9bd7ff', dark: '#3573a8' } },
      { x: 110, y: 560, largura: 180, altura: 120, desfoque: 90, opacidade: 0.55, cor: { light: '#b6b5ff', dark: '#5352a0' } },
      { x: -60, y: 620, largura: 520, altura: 300, desfoque: 100, opacidade: 0.8, cor: { light: '#91c0f3', dark: '#182940' } },
    ],
  },
  'emocao/quente': {
    gradiente: [
      { parada: 0, cor: { light: '#ffebd2', dark: '#71442c' } },
      { parada: 0.35, cor: { light: '#ffddbd', dark: '#87502f' } },
      { parada: 0.55, cor: { light: '#fbd2ad', dark: '#884931' } },
      { parada: 0.8, cor: { light: '#f4c89f', dark: '#6c3b26' } },
      { parada: 1, cor: { light: '#edc59e', dark: '#492a20' } },
    ],
    manchas: [
      { x: 0, y: 240, largura: 390, altura: 220, desfoque: 110, opacidade: 0.6, cor: { light: '#ffdf87', dark: '#ad622d' } },
      { x: 40, y: 470, largura: 320, altura: 140, desfoque: 90, opacidade: 0.45, cor: { light: '#ffa889', dark: '#a94331' } },
      { x: -40, y: 640, largura: 480, altura: 260, desfoque: 100, opacidade: 0.8, cor: { light: '#f4ceac', dark: '#5f3825' } },
    ],
  },
} satisfies Record<string, ReceitaFundo>;

/** Grão: mais fino (frequência maior) e mais presente que a primeira versão, nos dois modos. */
export const graoFundo = { tamanho: 0.85, intensidade: { light: 0.2, dark: 0.28 } } as const;

/** As manchas crescem em volta do próprio centro: a cor se espalha pela tela em vez de se concentrar. */
const ESPALHAR = 1.5;

function espalhada(r: ReceitaFundo): ReceitaFundo {
  return {
    ...r,
    manchas: r.manchas.map((m) => ({
      ...m,
      x: m.x - (m.largura * (ESPALHAR - 1)) / 2,
      y: m.y - (m.altura * (ESPALHAR - 1)) / 2,
      largura: m.largura * ESPALHAR,
      altura: m.altura * ESPALHAR,
      desfoque: m.desfoque * ESPALHAR,
    })),
  };
}
const cacheEspalhadas = new Map<ReceitaFundo, ReceitaFundo>();

export type ContextoFundo = Exclude<keyof typeof fundos, `emocao/${string}`>;
type FundoEmocao = 'emocao/fria' | 'emocao/quente';

const fundosPorEmocao = new Map<string, FundoEmocao>([
  ['tristeza', 'emocao/fria'],
  ['arrependido', 'emocao/fria'],
  ['repulsa', 'emocao/fria'],
  ['nojo', 'emocao/fria'],
  ['ansioso', 'emocao/fria'],
  ['preocupacao', 'emocao/fria'],
  ['deboa', 'emocao/quente'],
  ['tranquilidade', 'emocao/quente'],
  ['alegria', 'emocao/quente'],
  ['orgulho', 'emocao/quente'],
  ['empolgacao', 'emocao/quente'],
  ['desejo', 'emocao/quente'],
]);

/** Sem check-in ou com Entediado, mantém a receita do fluxo. */
export function receitaDeFundo(contexto: ContextoFundo, emocaoDeHoje?: string): ReceitaFundo {
  const chave = emocaoDeHoje ? fundosPorEmocao.get(idEmocaoAtual(emocaoDeHoje)) : undefined;
  const base: ReceitaFundo = fundos[chave ?? contexto];
  let r = cacheEspalhadas.get(base);
  if (!r) {
    r = espalhada(base);
    cacheEspalhadas.set(base, r);
  }
  return r;
}

/**
 * O Figma desenha as manchas com desfoque de camada, que esvazia a cor; no app o desfoque
 * é uma máscara (Skia) ou um degradê radial (web), por isso a opacidade sobe 1,5× e para em 0,92.
 */
export const opacidadeMancha = (opacidade: number) => Math.min(0.92, opacidade * 1.5);
export const opacidadeGrao = (modo: Modo) => graoFundo.intensidade[modo] * 1.5;
