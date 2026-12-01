import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTema } from '@/theme';

import Nome from '../../../assets/marca/assinatura-nome.svg';
import Simbolo from '../../../assets/marca/assinatura-simbolo.svg';

/**
 * "Marca / Assinatura Consi 2.0.0" (Figma de Interação, componente 3004:366): espiral + "consi".
 * O SVG foi separado em símbolo e nome para a entrada do app trocar a espiral pelos balões
 * de emoção sem mexer no nome. Desenho base de 87 × 23 (pequena); a grande é a de 180 px.
 */
const LARGURA_BASE = 87;
const ALTURA_BASE = 23;
/** Caixa do símbolo dentro da assinatura (em px do desenho base). */
const SIMBOLO = { x: -0.2, y: 5.1, lado: 17.4 };
const NOME = { x: 19.6, largura: 67.5 };

export const TAMANHOS_MARCA = {
  pequena: 87,
  media: 120,
  grande: 180,
} as const;

/** Lado do símbolo (espiral) em px para um tamanho da marca. */
export const ladoSimbolo = (tamanho: keyof typeof TAMANHOS_MARCA) =>
  (SIMBOLO.lado * TAMANHOS_MARCA[tamanho]) / LARGURA_BASE;

type Props = {
  tamanho?: keyof typeof TAMANHOS_MARCA;
  /** Troca a espiral por outro símbolo do mesmo tamanho (a entrada troca pelos balões de emoção). */
  simbolo?: ReactNode;
  cor?: string;
  style?: StyleProp<ViewStyle>;
};

export function Marca({ tamanho = 'pequena', simbolo, cor, style }: Props) {
  const { cores } = useTema();
  const k = TAMANHOS_MARCA[tamanho] / LARGURA_BASE;
  const tinta = cor ?? cores.text.primary;
  const lado = SIMBOLO.lado * k;
  return (
    <View
      style={[{ width: LARGURA_BASE * k, height: ALTURA_BASE * k }, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Consi"
    >
      <View
        style={{
          position: 'absolute',
          left: SIMBOLO.x * k,
          top: SIMBOLO.y * k,
          width: lado,
          height: lado,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {simbolo ?? <Simbolo width={lado} height={lado} corTraco={tinta} />}
      </View>
      <View style={{ position: 'absolute', left: NOME.x * k, top: 0 }}>
        <Nome width={NOME.largura * k} height={ALTURA_BASE * k} corTraco={tinta} />
      </View>
    </View>
  );
}
