import { useEffect, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { Texto } from '@/components/Texto';
import { vibrar } from '@/components/hobbies/Arraste';
import { useMovimentoReduzido } from '@/data/preferencias';
import { useIdioma } from '@/i18n';
import { radius, size, useTema } from '@/theme';

const nativo = Platform.OS !== 'web';

/** Os minutos da roda: de minuto em minuto no começo, depois em passos maiores. */
export const MINUTOS_RODA = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 45, 60];

/** Mesma geometria da roda de Hobbies (RodaHobbies, Figma 162:255): círculo à direita, valores pela borda. */
const CIRCULO = 772;
const DENTRO_DA_TELA = 103;
const PASSO = 72;
const RAIO_ARCO = 424;
const ANTES_DO_CIRCULO = 38;
/** Títulos/Médio (22 px) nos outros, crescendo até ~Títulos/Grande no escolhido. */
const ESCALA_ESCOLHIDO = 1.45;
const DISTANCIAS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const arco = (dy: number) => RAIO_ARCO - Math.sqrt(Math.max(0, RAIO_ARCO ** 2 - dy ** 2));

/**
 * Roda de duração da pausa ("Quanto tempo você precisa?", issue #37): arrastar para cima e para
 * baixo troca os minutos do centro, com vibração a cada valor; tocar num valor também o traz ao
 * centro. Segue a linguagem da roda de Hobbies. Com "Reduzir movimento", a roda pula sem mola.
 */
export function RodaTempo({ inicial, onMudar }: { inicial: number; onMudar: (minutos: number) => void }) {
  const { cores } = useTema();
  const { t } = useIdioma();
  const rotuloMinutos = (n: number) => t(n === 1 ? 'pausa.minuto' : 'pausa.minutos', { n });
  const reduzido = useMovimentoReduzido();
  const inicio = Math.max(0, MINUTOS_RODA.indexOf(inicial));
  const [area, setArea] = useState({ largura: 0, altura: 0 });
  const [pos] = useState(() => new Animated.Value(inicio));
  const [atual, setAtual] = useState(inicio);
  const vivo = useRef({ atual: inicio, inicio, onMudar, reduzido });
  useEffect(() => {
    vivo.current.onMudar = onMudar;
    vivo.current.reduzido = reduzido;
  });

  useEffect(() => {
    const id = pos.addListener(({ value }) => {
      const v = vivo.current;
      const i = Math.min(MINUTOS_RODA.length - 1, Math.max(0, Math.round(value)));
      if (i === v.atual) return;
      v.atual = i;
      vibrar();
      setAtual(i);
      v.onMudar(MINUTOS_RODA[i]);
    });
    return () => pos.removeListener(id);
  }, [pos]);

  const irPara = (i: number) => {
    if (vivo.current.reduzido) pos.setValue(i);
    else Animated.spring(pos, { toValue: i, useNativeDriver: nativo, speed: 14, bounciness: 4 }).start();
  };

  // eslint-disable-next-line react-hooks/refs -- os handlers só leem o ref nos eventos
  const [gesto] = useState(() => {
    const v = vivo.current;
    const max = MINUTOS_RODA.length - 1;
    const vertical = (dx: number, dy: number) => Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx);
    const limitar = (x: number) => (x < 0 ? x * 0.35 : x > max ? max + (x - max) * 0.35 : x);
    const ir = (i: number) => {
      if (v.reduzido) pos.setValue(i);
      else Animated.spring(pos, { toValue: i, useNativeDriver: nativo, speed: 14, bounciness: 4 }).start();
    };
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => vertical(g.dx, g.dy),
      onMoveShouldSetPanResponderCapture: (_, g) => vertical(g.dx, g.dy),
      onPanResponderGrant: () => pos.stopAnimation((x) => (v.inicio = x)),
      onPanResponderMove: (_, g) => pos.setValue(limitar(v.inicio - g.dy / PASSO)),
      onPanResponderRelease: (_, g) => {
        const alvo = Math.round(limitar(v.inicio - g.dy / PASSO) - (g.vy * 180) / PASSO);
        ir(Math.min(max, Math.max(0, alvo)));
      },
      onPanResponderTerminate: () => ir(v.atual),
    });
  });

  const medir = (e: LayoutChangeEvent) =>
    setArea({ largura: e.nativeEvent.layout.width, altura: e.nativeEvent.layout.height });

  const centroY = area.altura / 2;
  const esquerdaCirculo = area.largura - DENTRO_DA_TELA;
  const direita = area.largura - esquerdaCirculo + ANTES_DO_CIRCULO;

  return (
    <View
      style={styles.roda}
      onLayout={medir}
      {...gesto.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={t('pausa.duracao')}
      accessibilityHint={t('pausa.deslize')}
      accessibilityValue={{ text: rotuloMinutos(MINUTOS_RODA[atual]) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const passo = e.nativeEvent.actionName === 'increment' ? 1 : -1;
        irPara(Math.min(MINUTOS_RODA.length - 1, Math.max(0, atual + passo)));
      }}
    >
      {area.altura ? (
        <>
          <View
            pointerEvents="none"
            style={[styles.circulo, { left: esquerdaCirculo, top: centroY - CIRCULO / 2, borderColor: cores.vidro.borda }]}
          />
          <View
            pointerEvents="none"
            style={[
              styles.marcador,
              {
                left: esquerdaCirculo - size['touch-target'] / 2,
                top: centroY - size['icon-sm'] / 2,
                backgroundColor: cores.decor.accent,
              },
            ]}
          />
          {MINUTOS_RODA.map((min, i) => {
            const perto = (fora: number, centro: number) =>
              pos.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [fora, centro, fora], extrapolate: 'clamp' });
            return (
              <Animated.View
                key={min}
                style={[
                  styles.valor,
                  {
                    top: centroY - PASSO / 2,
                    right: direita,
                    opacity: pos.interpolate({
                      inputRange: [i - 4, i - 3, i + 3, i + 4],
                      outputRange: [0, 1, 1, 0],
                      extrapolate: 'clamp',
                    }),
                    transform: [
                      {
                        translateY: pos.interpolate({
                          inputRange: [i - 1, i + 1],
                          outputRange: [PASSO, -PASSO],
                          extrapolate: 'extend',
                        }),
                      },
                      {
                        translateX: pos.interpolate({
                          inputRange: DISTANCIAS.map((d) => i + d),
                          outputRange: DISTANCIAS.map((d) => arco(d * PASSO)),
                          extrapolate: 'clamp',
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Pressable
                  onPress={() => irPara(i)}
                  style={styles.toque}
                  accessibilityRole="button"
                  accessibilityLabel={rotuloMinutos(min)}
                >
                  <Animated.View
                    style={{
                      opacity: perto(0.4, 1),
                      transform: [{ scale: perto(1, ESCALA_ESCOLHIDO) }],
                      transformOrigin: 'right center',
                    }}
                  >
                    <Texto estilo="Títulos/Médio" cor={i === atual ? cores.text.accent : cores.text.primary}>
                      {min} min
                    </Texto>
                  </Animated.View>
                </Pressable>
              </Animated.View>
            );
          })}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  roda: { flex: 1, overflow: 'hidden' },
  circulo: { position: 'absolute', width: CIRCULO, height: CIRCULO, borderRadius: CIRCULO / 2, borderWidth: 2 },
  marcador: { position: 'absolute', width: size['touch-target'], height: size['icon-sm'], borderRadius: radius.pill },
  valor: { position: 'absolute', height: PASSO, justifyContent: 'center' },
  toque: { minHeight: size['touch-target'], justifyContent: 'center' },
});
