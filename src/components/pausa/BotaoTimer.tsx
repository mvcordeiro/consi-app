import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';

import { vibrarImpacto, vibrarSucesso } from '@/data/haptica';
import { useMovimentoReduzido } from '@/data/preferencias';
import { useIdioma } from '@/i18n';
import { borderWidth, duration, radius, space, useTema } from '@/theme';

import { Icone } from '../Icone';
import { Texto } from '../Texto';

const nativo = Platform.OS !== 'web';
/** Pulsos de vibração ao longo do pressionamento (10 s → um a cada 2,5 s; o último é o de sucesso). */
const PULSOS = 4;

type Props = {
  /** Quanto tempo é preciso segurar (o tempo de pausa do grupo). */
  duracaoMs: number;
  /**
   * Na pausa, "Segure para continuar" (Figma 638:4480). Depois do check-in, em contorno como em
   * 638:5433, com "Segure para abrir o aplicativo".
   */
  variante: 'continuar' | 'abrir';
  onContinuar: () => void;
};

/**
 * Botão de pressionar e segurar (issue #36): contorno border/focus; enquanto a pessoa segura,
 * o preenchimento bg/raised cresce da esquerda (translateX no driver nativo) e a vibração pulsa
 * a cada quarto do tempo. Só ao completar o tempo segurando, `onContinuar` é chamado. Soltar
 * antes esvazia o botão. Com "Reduzir movimento", o preenchimento anda em quartos e esvazia sem animação.
 */
export function BotaoTimer({ duracaoMs, variante, onContinuar }: Props) {
  const { cores } = useTema();
  const { t } = useIdioma();
  const reduzido = useMovimentoReduzido();
  const [largura, setLargura] = useState(0);
  const [progresso] = useState(() => new Animated.Value(0));
  const [restantes, setSegundos] = useState(Math.ceil(duracaoMs / 1000));
  const [segurando, setSegurando] = useState(false);
  const [pronto, setPronto] = useState(false);
  const estado = useRef({ inicio: 0, pulsos: 0, tique: null as ReturnType<typeof setInterval> | null });

  // Leitor de tela: avisa quando o pressionamento completa (só na virada).
  const estavaPronto = useRef(pronto);
  useEffect(() => {
    if (pronto && !estavaPronto.current) AccessibilityInfo.announceForAccessibility(t('pausa.pronto'));
    estavaPronto.current = pronto;
  }, [pronto, t]);

  const parar = () => {
    if (estado.current.tique) clearInterval(estado.current.tique);
    estado.current.tique = null;
    progresso.stopAnimation();
  };
  useEffect(() => () => parar(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const concluir = () => {
    if (pronto) return;
    parar();
    progresso.setValue(1);
    setPronto(true);
    setSegurando(false);
    vibrarSucesso();
    onContinuar();
  };

  const pressionar = () => {
    if (pronto) return;
    parar();
    setSegurando(true);
    const s = estado.current;
    s.inicio = Date.now();
    s.pulsos = 0;
    setSegundos(Math.ceil(duracaoMs / 1000));
    progresso.setValue(0);
    if (!reduzido) {
      Animated.timing(progresso, { toValue: 1, duration: duracaoMs, easing: Easing.linear, useNativeDriver: nativo }).start();
    }
    s.tique = setInterval(() => {
      const p = Math.min(1, (Date.now() - s.inicio) / duracaoMs);
      setSegundos(Math.max(0, Math.ceil((duracaoMs * (1 - p)) / 1000)));
      const quarto = Math.floor(p * PULSOS);
      if (reduzido) progresso.setValue(quarto / PULSOS);
      if (quarto > s.pulsos && quarto < PULSOS) vibrarImpacto();
      s.pulsos = quarto;
      if (p >= 1) concluir();
    }, 50);
  };

  const soltar = () => {
    if (pronto) return;
    parar();
    setSegurando(false);
    if (reduzido) progresso.setValue(0);
    else Animated.timing(progresso, { toValue: 0, duration: duration.slow, easing: Easing.out(Easing.ease), useNativeDriver: nativo }).start();
  };

  const segundos = segurando ? restantes : Math.ceil(duracaoMs / 1000);
  const rotulo = t(variante === 'continuar' ? 'pausa.segureContinuar' : 'pausa.segureAbrir');
  const tempo = (n: number) => t(n === 1 ? 'pausa.segundo' : 'pausa.segundos', { n });
  const principal = variante === 'continuar';

  return (
    <Pressable
      onPressIn={pressionar}
      onPressOut={soltar}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityHint={t('pausa.segureInstrucao', { tempo: tempo(Math.ceil(duracaoMs / 1000)) })}
      accessibilityValue={{ text: tempo(segundos) }}
      accessibilityState={{ busy: segurando }}
      onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
      style={[styles.botao, { borderColor: cores.vidro.borda }]}
    >
      {largura > 0 ? (
        <Animated.View
          style={[
            styles.preenchimento,
            {
              width: largura,
              backgroundColor: cores.vidro.base,
              borderColor: cores.vidro.borda,
              transform: [
                {
                  translateX: progresso.interpolate({ inputRange: [0, 1], outputRange: [-largura, 0], extrapolate: 'clamp' }),
                },
              ],
            },
          ]}
        />
      ) : null}
      {/* Num View: na web, o preenchimento absoluto seria pintado por cima do SVG. */}
      <View style={styles.conteudo}>
        <Icone nome="relogio" tamanho={24} cor={cores.text.accent} />
        <Texto estilo="Texto/Botões e rótulos" cor={principal ? cores.icon.primary : cores.text.accent}>
          {segurando ? `${segundos}s` : rotulo}
        </Texto>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    height: 53,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[20],
    borderRadius: radius.full,
    borderWidth: borderWidth.thin,
    overflow: 'hidden',
  },
  // No Figma o preenchimento é outro botão (bg/raised + borda border/focus) por baixo.
  preenchimento: {
    position: 'absolute',
    left: -borderWidth.thin,
    top: -borderWidth.thin,
    bottom: -borderWidth.thin,
    borderRadius: radius.full,
    borderWidth: borderWidth.thin,
  },
  conteudo: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
});
