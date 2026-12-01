import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet } from 'react-native';

import { BalaoEmocao } from '@/components/home/BalaoEmocao';
import { ladoSimbolo, Marca } from '@/components/marca/Marca';
import { TelaOnboarding } from '@/components/onboarding';
import { emocoes } from '@/data/emocoes';
import { useMovimentoReduzido } from '@/data/preferencias';
import { easing } from '@/theme';

/**
 * A1 · Entrada (Figma 2.0.0: "Logo · entrada", 3002:3981 e as 5 variações seguintes).
 * A marca surge; a espiral vira o balão de emoção e passa rápido pelas 14 emoções;
 * depois a tela abre para o splash, onde os balões "explodem" do centro com o texto.
 */
const ENTRADA_MS = 900;
const PARADO_MS = 500;
/** Tempo de cada emoção no lugar da espiral. */
const PASSO_MS = 110;
const SAIDA_MS = 450;
const nativo = Platform.OS !== 'web';

export default function A1Entrada() {
  const reduzido = useMovimentoReduzido();
  const [v] = useState(() => new Animated.Value(0));
  // -1: espiral; 0…13: índice da emoção no lugar dela
  const [passo, setPasso] = useState(-1);
  const lado = ladoSimbolo('grande');

  useEffect(() => {
    const curva = Easing.bezier(...easing.standard);
    let ciclo: ReturnType<typeof setInterval> | undefined;
    let saida: Animated.CompositeAnimation | undefined;
    const entrada = Animated.timing(v, { toValue: 1, duration: ENTRADA_MS, easing: curva, useNativeDriver: nativo });

    const sair = () => {
      saida = Animated.timing(v, { toValue: 2, duration: SAIDA_MS, easing: curva, useNativeDriver: nativo });
      saida.start(({ finished }) => finished && router.replace('/onboarding/splash'));
    };

    entrada.start(({ finished }) => {
      if (!finished) return;
      // com movimento reduzido, a marca só aparece e some, sem a troca rápida de emoções
      if (reduzido) {
        setTimeout(sair, PARADO_MS * 2);
        return;
      }
      setTimeout(() => {
        let i = 0;
        setPasso(0);
        ciclo = setInterval(() => {
          i += 1;
          if (i >= emocoes.length) {
            clearInterval(ciclo);
            sair();
            return;
          }
          setPasso(i);
        }, PASSO_MS);
      }, PARADO_MS);
    });
    return () => {
      entrada.stop();
      saida?.stop();
      clearInterval(ciclo);
    };
  }, [reduzido, v]);

  const emocao = passo >= 0 ? emocoes[passo] : undefined;

  return (
    <TelaOnboarding>
      <Animated.View
        style={[
          styles.centro,
          {
            opacity: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }),
            transform: [{ scale: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0.92, 1, 1.06] }) }],
          },
        ]}
      >
        <Marca
          tamanho="grande"
          simbolo={
            emocao ? (
              <BalaoEmocao
                key={emocao.id}
                Svg={emocao.Svg}
                Textura={emocao.Textura}
                circulo={emocao.circulo}
                tamanho={lado}
                flutuar={false}
              />
            ) : undefined
          }
        />
      </Animated.View>
    </TelaOnboarding>
  );
}

const styles = StyleSheet.create({
  // centro da tela inteira (ignora o respiro do topo do TelaOnboarding)
  centro: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
