import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useIdioma } from '@/i18n';
import { tempo, useTema } from '@/theme';

import { Texto } from '../../Texto';
import { IconeHobbies } from '../assets';
import { textosInteracoes } from '../textosInteracoes';
import { Cabeca, Casca, vibrar, type PropsMecanica } from './comum';

/** Tempo segurando até revelar: curto o bastante para não cansar. */
const TEMPO = tempo.segurarDrop;
const TAM = 88;
const TRACO = 5;
const RAIO = (TAM - TRACO) / 2;
const VOLTA = 2 * Math.PI * RAIO;

/**
 * 3 · Pressionar e segurar — segurar o botão redondo enche o anel em 1,5 s, com um tique
 * a cada quarto; soltar antes esvazia o anel devagar (o progresso não some de uma vez).
 */
export function Segurar({ onRevelar }: PropsMecanica) {
  const { cores } = useTema();
  const texto = textosInteracoes[useIdioma().idioma];
  const [p] = useState(() => new Animated.Value(0));
  const [segurando, setSegurando] = useState(false);
  // O anel lê o progresso do listener (um Circle animado direto avisa "collapsable" no web).
  const [progresso, setProgresso] = useState(0);
  const animacao = useRef<Animated.CompositeAnimation | null>(null);
  const valor = useRef(0);
  const quarto = useRef(0);
  const fim = useRef(false);

  useEffect(() => {
    const id = p.addListener(({ value }) => {
      valor.current = value;
      setProgresso(value);
      const q = Math.floor(value * 4);
      if (q > quarto.current && q < 4) vibrar();
      quarto.current = q;
    });
    return () => p.removeListener(id);
  }, [p]);

  const comecar = () => {
    if (fim.current) return;
    setSegurando(true);
    vibrar();
    animacao.current?.stop();
    animacao.current = Animated.timing(p, {
      toValue: 1,
      duration: TEMPO * (1 - valor.current),
      easing: Easing.linear,
      useNativeDriver: false,
    });
    animacao.current.start(({ finished }) => {
      if (!finished) return;
      fim.current = true;
      setSegurando(false);
      vibrar('sucesso');
      setTimeout(onRevelar, 250);
    });
  };

  const soltar = () => {
    if (fim.current) return;
    setSegurando(false);
    animacao.current?.stop();
    animacao.current = Animated.timing(p, {
      toValue: 0,
      duration: 500 * valor.current,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    });
    animacao.current.start();
  };

  const escala = p.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  return (
    <Casca>
      <Cabeca instrucao={texto.segurarInstrucao} />
      <View style={styles.area}>
        <Pressable
          onPressIn={comecar}
          onPressOut={soltar}
          hitSlop={16}
          accessibilityRole="button"
          accessibilityLabel={texto.segurarAcessivel}
          accessibilityHint={texto.segurarDica}
          accessibilityActions={[{ name: 'activate', label: texto.revelar }]}
          onAccessibilityAction={onRevelar}
        >
          <Animated.View style={[styles.botao, { transform: [{ scale: escala }] }]}>
            <Svg width={TAM} height={TAM} style={StyleSheet.absoluteFill}>
              <Circle cx={TAM / 2} cy={TAM / 2} r={RAIO} stroke={cores.tinta.primary.pressed} strokeWidth={TRACO} fill={cores.tinta.primary.default} />
              <Circle
                cx={TAM / 2}
                cy={TAM / 2}
                r={RAIO}
                stroke={cores.text.primary}
                strokeWidth={TRACO}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={`${VOLTA} ${VOLTA}`}
                strokeDashoffset={VOLTA * (1 - progresso)}
                transform={`rotate(-90 ${TAM / 2} ${TAM / 2})`}
              />
            </Svg>
            {/* Acima do SVG (que é absoluto e, no web, pintaria por cima). */}
            <View style={styles.icone}>
              <IconeHobbies width={28} height={28} corTraco={cores.text.primary} />
            </View>
          </Animated.View>
        </Pressable>
        <Texto estilo="Texto/Botões e rótulos" cor={cores.text.secondary}>
          {segurando ? texto.continue : texto.segurar}
        </Texto>
      </View>
    </Casca>
  );
}

const styles = StyleSheet.create({
  area: { alignItems: 'center', gap: 12 },
  botao: { width: TAM, height: TAM, alignItems: 'center', justifyContent: 'center' },
  icone: { position: 'relative', zIndex: 1 },
});

