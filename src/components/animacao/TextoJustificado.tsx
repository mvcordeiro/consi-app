import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { useMovimentoReduzido } from '@/data/preferencias';
import { easing, estiloDaFonte, useTema } from '@/theme';

import { Texto } from '../Texto';
import { DURACAO_PALAVRA_MS, PASSO_PALAVRA_MS } from './TextoAnimado';

/**
 * Frase de destaque justificada (#47), como na "Direção final" do Figma (1002:10634):
 * Book Flare grande, palavras espalhadas até as bordas do bloco, às vezes com Premos
 * ou ícones no meio da frase.
 *
 * Só para frases curtas de destaque, nunca para texto de interface ou longo: o espaço
 * irregular entre palavras atrapalha a leitura de quem tem dislexia.
 *
 * As linhas vêm escritas à mão (`linhas`), porque frase de destaque é peça visual e a
 * quebra é decisão de design. O bloco mede a linha mais longa e abre um pouco além dela
 * (ou usa `largura`), sem passar da tela; as linhas se espalham até as bordas e a
 * última fica alinhada à esquerda, como no justificado tipográfico.
 */
export type Trecho = string | { item: ReactNode; chave: string };

type Props = {
  linhas: Trecho[][];
  /** Texto lido pelo leitor de tela (os itens do meio da frase são decorativos). */
  rotulo: string;
  tamanho?: number;
  cor?: string;
  /** Quando começa a aparecer, palavra por palavra (ms). */
  atraso?: number;
  /** Largura do bloco em px. */
  largura?: number;
  style?: StyleProp<ViewStyle>;
};

const nativo = Platform.OS !== 'web';
/** Quanto o bloco abre além da linha mais longa, para ela também respirar. */
const ABERTURA = 1.06;
const curva = Easing.bezier(...easing.standard);

/** Momento em que a última palavra da frase termina de começar a aparecer. */
export function fimDoJustificado(linhas: Trecho[][], inicioMs: number) {
  const total = linhas.reduce((n, l) => n + l.length, 0);
  return inicioMs + total * PASSO_PALAVRA_MS + DURACAO_PALAVRA_MS / 2;
}

export function TextoJustificado({ linhas, rotulo, tamanho = 34, cor, atraso = 0, largura, style }: Props) {
  const { cores } = useTema();
  const { width } = useWindowDimensions();
  // 1ª passada: o bloco encolhe até a linha mais longa; depois abre um pouco além dela
  const [natural, setNatural] = useState(0);
  const alvo = largura ?? (natural ? natural * ABERTURA : undefined);
  const larguraBloco = alvo === undefined ? undefined : Math.min(alvo, width - 64);
  const tinta = cor ?? cores.text.primary;
  const fonte = [
    estiloDaFonte('Book Flare'),
    { fontSize: tamanho, lineHeight: tamanho * 1.28, letterSpacing: -tamanho * 0.025 },
  ];
  let indice = 0;

  return (
    <View
      style={[styles.bloco, larguraBloco === undefined ? null : { width: larguraBloco }, style]}
      onLayout={(e) => {
        if (!natural && largura === undefined) setNatural(e.nativeEvent.layout.width);
      }}
      accessible accessibilityRole="text" accessibilityLabel={rotulo}>
      {linhas.map((linha, l) => {
        const ultima = l === linhas.length - 1;
        return (
          <View
            key={l}
            style={[styles.linha, { gap: tamanho * 0.28 }, ultima ? styles.ultima : styles.cheia]}
            importantForAccessibility="no-hide-descendants"
          >
            {linha.map((trecho) => {
              const i = indice++;
              const conteudo =
                typeof trecho === 'string' ? (
                  <Texto estilo="Títulos/Destaque" cor={tinta} style={fonte}>
                    {trecho}
                  </Texto>
                ) : (
                  <View style={[styles.item, { height: tamanho * 1.28 }]}>{trecho.item}</View>
                );
              return (
                <Fragment key={typeof trecho === 'string' ? `${i}-${trecho}` : trecho.chave}>
                  <Palavra atraso={atraso + i * PASSO_PALAVRA_MS}>{conteudo}</Palavra>
                </Fragment>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

function Palavra({ atraso, children }: { atraso: number; children: ReactNode }) {
  const reduzido = useMovimentoReduzido();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animacao = Animated.timing(v, {
      toValue: 1,
      delay: atraso,
      duration: reduzido ? 200 : DURACAO_PALAVRA_MS,
      easing: curva,
      useNativeDriver: nativo,
    });
    animacao.start();
    return () => animacao.stop();
  }, [atraso, reduzido, v]);
  const subida = reduzido ? 0 : 8;
  return (
    <Animated.View
      style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [subida, 0] }) }] }}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bloco: { alignSelf: 'center', alignItems: 'stretch' },
  linha: { flexDirection: 'row', alignItems: 'center' },
  cheia: { justifyContent: 'space-between' },
  ultima: { justifyContent: 'flex-start' },
  item: { justifyContent: 'center' },
});
