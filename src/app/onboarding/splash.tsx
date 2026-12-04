import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type GestureResponderEvent,
  type PanResponderGestureState,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aparecer, TextoAnimado } from '@/components/animacao';
import { BalaoEmocao } from '@/components/home/BalaoEmocao';
import { Marca } from '@/components/marca/Marca';
import { TelaOnboarding } from '@/components/onboarding';
import { emocaoPorId } from '@/data/emocoes';
import { useMovimentoReduzido } from '@/data/preferencias';
import { useIdioma } from '@/i18n';
import { easing, spaceFixo as space, tipografia, useTema } from '@/theme';

/**
 * A1 · Splash (Figma 2.0.0: "Splash · arraste para cima", 3002:3986).
 * Vem da entrada: os balões de emoção "explodem" do centro até os lugares do frame
 * enquanto o texto aparece. Só avança arrastando para cima; enquanto o dedo sobe,
 * marca, balões e texto sobem junto (em velocidades diferentes) e somem.
 */
const LIMITE_PX = 120;

/**
 * Balões do frame (390 × 844): centro em relação ao centro da tela e lado em px.
 * No Figma: Medo, Esperança, Desprezo, Desejo, Tristeza, Orgulho e Satisfeito; no app,
 * as emoções que usam essas artes, incluindo Esperança no balão de Tranquilidade.
 */
const BALOES = [
  { id: 'orgulho', x: 220 - 195, y: 362 - 422, lado: 50 },
  { id: 'tranquilidade', x: 326 - 195, y: 384 - 422, lado: 36 },
  { id: 'preocupacao', x: 329 - 195, y: 457 - 422, lado: 34 },
  { id: 'deboa', x: 244 - 195, y: 483 - 422, lado: 31 },
  { id: 'tristeza', x: 118 - 195, y: 485 - 422, lado: 33 },
  { id: 'desejo', x: 68 - 195, y: 460 - 422, lado: 21 },
  { id: 'ansioso', x: 83 - 195, y: 368 - 422, lado: 32 },
] as const;
/** Todos saem do centro, devagar e sem mola; a ordem de saída é espalhada, não em volta. */
const VOO_MS = 1500;
const SAIDA_MS = [0, 180, 60, 300, 120, 240, 360];

const nativo = Platform.OS !== 'web';

function useAvancoSplash(arraste: Animated.Value, altura: number) {
  const saindo = useRef(false);

  const mover = useCallback((_: GestureResponderEvent, g: PanResponderGestureState) => {
    if (!saindo.current) arraste.setValue(Math.max(0, -g.dy));
  }, [arraste]);

  const soltar = useCallback((_: GestureResponderEvent, g: PanResponderGestureState) => {
    if (saindo.current) return;
    // passou do limite, ou foi um movimento rápido e de tamanho razoável
    if (-g.dy > LIMITE_PX || (g.vy < -0.8 && -g.dy > LIMITE_PX / 2)) {
      saindo.current = true;
      Animated.timing(arraste, {
        toValue: altura,
        duration: 650,
        easing: Easing.bezier(...easing.standard),
        useNativeDriver: nativo,
      }).start(() => router.replace('/onboarding/nome'));
    } else {
      Animated.spring(arraste, { toValue: 0, useNativeDriver: nativo }).start();
    }
  }, [arraste, altura]);

  const comecar = useCallback(() => {
    if (saindo.current) return;
    saindo.current = true;
    router.replace('/onboarding/nome');
  }, []);

  return { mover, soltar, comecar };
}

export default function A1Splash() {
  const { cores } = useTema();
  const { t } = useIdioma();
  const texto = t('onboarding.splash');
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const escala = Math.min(width / 390, 1.2);

  // quanto o dedo subiu (px, sempre ≥ 0)
  const [arraste] = useState(() => new Animated.Value(0));
  // convite: a dica "Arraste para cima" flutua levemente
  const [convite] = useState(() => new Animated.Value(0));
  const { mover, soltar, comecar } = useAvancoSplash(arraste, height);

  const parado = useMovimentoReduzido();
  // Com leitor de tela o arraste não chega ao app: um botão "Começar" cobre a tela no lugar dele.
  const [leitor, setLeitor] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setLeitor).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setLeitor);
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (parado) return;
    const ida = { duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: nativo };
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(convite, { toValue: 1, ...ida }),
        Animated.timing(convite, { toValue: 0, ...ida }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [convite, parado]);

  const gesto = useMemo(
    () =>
      PanResponder.create({
        // um toque não faz nada: o gesto só "pega" quando o dedo sobe
        onStartShouldSetPanResponder: () => false,
        // na fase de captura: o texto e os balões não ficam com o arraste
        onMoveShouldSetPanResponderCapture: (_, g) => g.dy < -4 && Math.abs(g.dy) > Math.abs(g.dx),
        onMoveShouldSetPanResponder: (_, g) => g.dy < -4 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: mover,
        onPanResponderRelease: soltar,
      }),
    [mover, soltar],
  );

  // cada camada sobe numa velocidade (parallax) e some aos poucos
  const subir = (fator: number) => ({
    transform: [{ translateY: Animated.multiply(arraste, -fator) }],
  });
  const sumir = (ate: number) => ({
    opacity: arraste.interpolate({ inputRange: [0, ate], outputRange: [1, 0], extrapolate: 'clamp' }),
  });

  return (
    <TelaOnboarding>
      <View style={StyleSheet.absoluteFill} {...gesto.panHandlers}>
        <Animated.View style={[styles.logo, subir(1.1), sumir(240)]} pointerEvents="none">
          <Aparecer atraso={200}>
            <Marca />
          </Aparecer>
        </Animated.View>

        <Animated.View style={[styles.centro, subir(1.0), sumir(260)]} pointerEvents="none">
          {BALOES.map((b, i) => (
            <Explosao
              key={b.id}
              x={b.x * escala}
              y={b.y * escala}
              atraso={150 + SAIDA_MS[i]}
              reduzido={parado}
            >
              <Balao id={b.id} lado={b.lado * escala} />
            </Explosao>
          ))}
        </Animated.View>

        <Animated.View style={[styles.centro, subir(0.9), sumir(260)]} pointerEvents="none">
          <TextoAnimado texto={texto} estilo="Títulos/Médio" atraso={250} style={styles.texto} />
        </Animated.View>

        <Animated.View
          style={[styles.arraste, { bottom: Math.max(insets.bottom, space[16]) + space[64] }, subir(0.6), sumir(120)]}
        >
          <Aparecer atraso={900}>
            <Animated.Text
              style={[
                tipografia['Texto/Médio'],
                { color: cores.text.link, textAlign: 'center' },
                { transform: [{ translateY: convite.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] },
              ]}
            >
              {t('onboarding.arraste')}
            </Animated.Text>
          </Aparecer>
        </Animated.View>
      </View>

      {leitor ? (
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel={`${texto} ${t('onboarding.comecar')}`}
          onPress={comecar}
        />
      ) : null}
    </TelaOnboarding>
  );
}

function Balao({ id, lado }: { id: string; lado: number }) {
  const e = emocaoPorId(id);
  if (!e) return null;
  return <BalaoEmocao Svg={e.Svg} Textura={e.Textura} circulo={e.circulo} tamanho={lado} deriva />;
}

/** O balão nasce pequeno no centro da tela e se afasta devagar até o lugar do frame. */
function Explosao({
  x,
  y,
  atraso,
  reduzido,
  children,
}: {
  x: number;
  y: number;
  atraso: number;
  reduzido: boolean;
  children: React.ReactNode;
}) {
  const [v] = useState(() => new Animated.Value(reduzido ? 1 : 0));
  useEffect(() => {
    if (reduzido) return;
    const anim = Animated.sequence([
      Animated.delay(atraso),
      Animated.timing(v, { toValue: 1, duration: VOO_MS, easing: Easing.out(Easing.cubic), useNativeDriver: nativo }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [atraso, reduzido, v]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        opacity: v.interpolate({ inputRange: [0, 0.12, 1], outputRange: [0, 1, 1] }),
        transform: [
          { translateX: Animated.multiply(v, x) },
          { translateY: Animated.multiply(v, y) },
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // centro da tela inteira, como no frame (o texto fica 28 px acima do meio)
  centro: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  texto: { width: 225 },
  logo: { position: 'absolute', top: 80, left: 0, right: 0, alignItems: 'center' },
  arraste: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
