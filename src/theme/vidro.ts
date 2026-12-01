import { Platform } from 'react-native';

import type { Modo } from './tokens';

export const vidroPorModo: Record<Modo, { base: string; suave: string; ativo: string; borda: string }> = {
  light: { base: '#FFFFFF66', suave: '#FFFFFF30', ativo: '#FFFFFF99', borda: '#22222240' },
  dark: { base: '#10101055', suave: '#10101022', ativo: '#FFFFFF26', borda: '#FFFFFF52' },
};

export const desfoqueVidro = Platform.OS === 'web' ? { backdropFilter: 'blur(14px)' } : undefined;
