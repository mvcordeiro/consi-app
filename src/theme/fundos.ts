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
  'emocao/quente': {
    gradiente: [
      { parada: 0, cor: { light: '#e2dbe6', dark: '#5b506f' } },
      { parada: 0.35, cor: { light: '#f2e1e2', dark: '#7b5e66' } },
      { parada: 0.55, cor: { light: '#f4d8d4', dark: '#7f4a4a' } },
      { parada: 0.8, cor: { light: '#ced0cf', dark: '#30393e' } },
      { parada: 1, cor: { light: '#c6c4c2', dark: '#1f2023' } },
    ],
    manchas: [
      { x: 0, y: 240, largura: 390, altura: 220, desfoque: 110, opacidade: 0.6, cor: { light: '#f8e7e4', dark: '#896a6a' } },
      { x: 40, y: 470, largura: 320, altura: 140, desfoque: 90, opacidade: 0.45, cor: { light: '#fbd4ca', dark: '#904234' } },
      { x: -40, y: 640, largura: 480, altura: 260, desfoque: 100, opacidade: 0.8, cor: { light: '#c7c9c9', dark: '#212b32' } },
    ],
  },
  'emocao/neutra': {
    gradiente: [
      { parada: 0, cor: { light: '#e2e2df', dark: '#596060' } },
      { parada: 0.4, cor: { light: '#dadcda', dark: '#485355' } },
      { parada: 0.74, cor: { light: '#d2d5d4', dark: '#39444a' } },
      { parada: 1, cor: { light: '#c9cccd', dark: '#25303a' } },
    ],
    manchas: [
      { x: 40, y: 200, largura: 324, altura: 250, desfoque: 120, opacidade: 0.52, cor: { light: '#e6e3df', dark: '#636261' } },
      { x: 60, y: 480, largura: 285, altura: 190, desfoque: 108, opacidade: 0.42, cor: { light: '#dce0df', dark: '#4d5b61' } },
    ],
  },
} satisfies Record<string, ReceitaFundo>;

export const graoFundo = { tamanho: 0.6, intensidade: { light: 0.12, dark: 0.18 } } as const;

export type ContextoFundo = Exclude<keyof typeof fundos, `emocao/${string}`>;
type FundoEmocao = Exclude<keyof typeof fundos, ContextoFundo>;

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
  ['tedio', 'emocao/neutra'],
]);

/** Recebe o ID do check-in mais recente de hoje. Sem check-in, usa a receita do fluxo. */
export function receitaDeFundo(contexto: ContextoFundo, emocaoDeHoje?: string): ReceitaFundo {
  const chave = emocaoDeHoje ? fundosPorEmocao.get(idEmocaoAtual(emocaoDeHoje)) : undefined;
  return fundos[chave ?? contexto];
}
