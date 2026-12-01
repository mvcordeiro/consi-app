import { Platform } from 'react-native';

import type { Modo } from './tokens';

/**
 * Vidro do redesign 2.0.0: coleção "01 Color", grupo glass/* do Design System.
 * Superfícies e ações do app são vidro sobre os fundos granulados; só as emoções
 * (Premos) e as ilustrações continuam com tinta sólida (`cores.tinta`).
 *
 *   base, suave, ativo, painel, borda, indicador → vidro neutro
 *   primario, primario-ativo     → vidro com leve tom do acento (azul no Dark, laranja no Light)
 *   secundario, secundario-ativo → vidro com o tom do outro acento
 */
export type Vidro = {
  base: string;
  suave: string;
  ativo: string;
  borda: string;
  painel: string;
  indicador: string;
  primario: string;
  'primario-ativo': string;
  secundario: string;
  'secundario-ativo': string;
};

export const vidroPorModo: Record<Modo, Vidro> = {
  light: {
    base: '#FFFFFF66',
    suave: '#FFFFFF4D',
    ativo: '#FFFFFF99',
    borda: '#22222266',
    painel: '#FFFFFFD9',
    indicador: '#222222A3',
    primario: '#FAAA2780',
    'primario-ativo': '#FAAA27B3',
    secundario: '#4362E540',
    'secundario-ativo': '#4362E573',
  },
  dark: {
    base: '#10101055',
    suave: '#10101038',
    ativo: '#FFFFFF26',
    borda: '#FFFFFF6B',
    painel: '#161616D9',
    indicador: '#FFFFFFA3',
    primario: '#4362E566',
    'primario-ativo': '#4362E599',
    secundario: '#FAAA2759',
    'secundario-ativo': '#FAAA278C',
  },
};

/** Desfoque do que está atrás do vidro. Na web vem do CSS; no Android e iOS o vidro é só translúcido. */
export const desfoqueVidro = Platform.OS === 'web' ? { backdropFilter: 'blur(14px)' } : undefined;
/** Folhas e painéis por cima do conteúdo: desfoque mais forte, para o fundo não competir com o texto. */
export const desfoqueForte = Platform.OS === 'web' ? { backdropFilter: 'blur(28px) saturate(140%)' } : undefined;
