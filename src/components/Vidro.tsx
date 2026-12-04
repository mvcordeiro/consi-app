import { BlurTargetView, BlurView } from 'expo-blur';
import { createContext, createRef, useContext, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTema } from '@/theme';

/**
 * Superfície de vidro do redesign 2.0.0: desfoca o que está atrás e pinta o vidro do tema por cima.
 *
 *   web     → backdrop-filter (desfoque real)
 *   iOS     → BlurView nativo
 *   Android → BlurView nativo a partir da API 31 com um alvo; vidro mais denso nos demais casos.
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
export const suportaDesfoqueAndroid = Platform.OS === 'android' && Number(Platform.Version) >= 31;
type AlvoDesfoque = ComponentRef<typeof View>;
const ContextoDesfoque = createContext<RefObject<AlvoDesfoque | null> | undefined>(undefined);

/** Um alvo partilhado pelas superfícies de vidro. Deixe o vidro acima do alvo, como irmão. */
export function CamadasDeVidro({ fundo, children }: { fundo: ReactNode; children: ReactNode }) {
  const [alvo] = useState(() => createRef<AlvoDesfoque>());

  return (
    <View style={styles.tela}>
      <ContextoDesfoque value={suportaDesfoqueAndroid ? alvo : undefined}>
        {suportaDesfoqueAndroid ? (
          <BlurTargetView ref={alvo} style={StyleSheet.absoluteFill} pointerEvents="none">
            {fundo}
          </BlurTargetView>
        ) : fundo}
        {children}
      </ContextoDesfoque>
    </View>
  );
}

export function Vidro({ children, nivel = 'card', style }: Props) {
  const { cores, modo } = useTema();
  const alvo = useContext(ContextoDesfoque);
  const cor = nivel === 'painel' ? cores.vidro.painel : cores.vidro.base;

  if (Platform.OS === 'ios' || (suportaDesfoqueAndroid && alvo)) {
    return (
      <View style={[styles.recorte, style]}>
        <BlurView
          blurTarget={alvo}
          blurMethod={alvo ? 'dimezisBlurViewSdk31Plus' : undefined}
          intensity={INTENSIDADE[nivel]}
          tint={modo === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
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
  tela: { flex: 1 },
  // o BlurView não respeita borderRadius sozinho: o recorte vem do pai
  recorte: { overflow: 'hidden' },
});
