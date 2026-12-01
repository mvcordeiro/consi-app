import { Platform } from 'react-native';

import type { Modo } from './tokens';

export const vidroPorModo: Record<Modo, { base: string; suave: string; ativo: string; borda: string; painel: string; indicador: string }> = {
  light: { base: '#FFFFFF66', suave: '#FFFFFF30', ativo: '#FFFFFF99', borda: '#22222240', painel: '#FFFFFFB8', indicador: '#222222A3' },
  dark: { base: '#10101055', suave: '#10101022', ativo: '#FFFFFF26', borda: '#FFFFFF52', painel: '#141414B8', indicador: '#FFFFFFA3' },
};

export const desfoqueVidro = Platform.OS === 'web' ? { backdropFilter: 'blur(14px)' } : undefined;
