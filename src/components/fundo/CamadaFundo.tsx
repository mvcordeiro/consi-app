import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, Ellipse, FeGaussianBlur, FeTurbulence, Filter, LinearGradient, Rect, Stop } from 'react-native-svg';

import { graoFundo, type ReceitaFundo } from '@/theme/fundos';
import type { Modo } from '@/theme/tokens';

export type PropsCamada = {
  receita: ReceitaFundo;
  modo: Modo;
  largura: number;
  altura: number;
  mover: boolean;
  grao: boolean;
};

export function CamadaFundo({ receita, modo, grao }: PropsCamada) {
  const id = useId();
  return (
    <>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={`${id}-fundo`} x1="0%" x2="0%" y1="0%" y2="100%">
            {receita.gradiente.map(({ parada, cor }) => (
              <Stop key={parada} offset={parada} stopColor={cor[modo]} />
            ))}
          </LinearGradient>
          {receita.manchas.map(({ desfoque }, i) => (
            <Filter key={i} id={`${id}-mancha-${i}`} x="-100%" y="-100%" width="300%" height="300%">
              <FeGaussianBlur stdDeviation={desfoque / 2} />
            </Filter>
          ))}
        </Defs>
        <Rect width="390" height="844" fill={`url(#${id}-fundo)`} />
        {receita.manchas.map((m, i) => (
          <Ellipse key={i} cx={m.x + m.largura / 2} cy={m.y + m.altura / 2}
            rx={m.largura / 2} ry={m.altura / 2} filter={`url(#${id}-mancha-${i})`}
            fill={m.cor[modo]} opacity={m.opacidade} />
        ))}
      </Svg>
      {grao ? (
        <Svg style={[StyleSheet.absoluteFill, { mixBlendMode: 'overlay', opacity: graoFundo.intensidade[modo] }]}
          width="100%" height="100%">
          <Defs>
            <Filter id={`${id}-grao`}>
              <FeTurbulence type="fractalNoise" baseFrequency={graoFundo.tamanho} numOctaves={2} seed={42} />
            </Filter>
          </Defs>
          <Rect width="100%" height="100%" filter={`url(#${id}-grao)`} />
        </Svg>
      ) : null}
    </>
  );
}
