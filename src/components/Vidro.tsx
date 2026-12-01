import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTema } from '@/theme';

/**
 * Superfície de vidro do redesign 2.0.0: desfoca o que está atrás e pinta o vidro do tema por cima.
 *
 *   web     → backdrop-filter (desfoque real)
 *   iOS     → BlurView nativo
 *   Android → vidro mais denso, sem desfoque: o BlurView do Android só desfoca o que está dentro
 *             de um BlurTargetView, que ainda não envolve as telas (ver #57)
 *
 * `nivel`: "card" para cartões e pilhas (o que está atrás não pode aparecer), "painel" para
 * folhas e barras por cima do conteúdo.
 */
type Props = {
  children?: ReactNode;
  nivel?: 'card' | 'painel';
  style?: StyleProp<ViewStyle>;
};

const INTENSIDADE = { card: 40, painel: 70 } as const;
const DESFOQUE_WEB = { card: 'blur(24px) saturate(140%)', painel: 'blur(32px) saturate(150%)' } as const;

export function Vidro({ children, nivel = 'card', style }: Props) {
  const { cores, modo } = useTema();
  const cor = nivel === 'painel' ? cores.vidro.painel : cores.vidro.base;

  if (Platform.OS === 'ios') {
    return (
      <View style={[styles.recorte, style]}>
        <BlurView intensity={INTENSIDADE[nivel]} tint={modo === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: cor }]} />
        {children}
      </View>
    );
  }

  if (Platform.OS === 'web') {
    return (
      <View style={[{ backgroundColor: cor, backdropFilter: DESFOQUE_WEB[nivel] } as ViewStyle, style]}>{children}</View>
    );
  }

  return <View style={[{ backgroundColor: cores.vidro.painel }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  // o BlurView não respeita borderRadius sozinho: o recorte vem do pai
  recorte: { overflow: 'hidden' },
});
