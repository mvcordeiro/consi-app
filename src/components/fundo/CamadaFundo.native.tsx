import { BlurMask, Canvas, Fill, FractalNoise, Group, LinearGradient, Oval, vec } from '@shopify/react-native-skia';
import { useCallback, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { useDerivedValue, useFrameCallback, useSharedValue, type FrameInfo, type SharedValue } from 'react-native-reanimated';

import { graoFundo, opacidadeGrao, opacidadeMancha, type ReceitaFundo } from '@/theme/fundos';
import type { Modo } from '@/theme/tokens';

export type PropsCamada = {
  receita: ReceitaFundo;
  modo: Modo;
  largura: number;
  altura: number;
  mover: boolean;
  grao: boolean;
  capturavel?: boolean;
};

const CICLOS_MS = [24000, 30000, 40000, 20000];

function Mancha({ mancha, modo, indice, tempo }: {
  mancha: ReceitaFundo['manchas'][number];
  modo: Modo;
  indice: number;
  tempo: SharedValue<number>;
}) {
  const ciclo = CICLOS_MS[indice % CICLOS_MS.length];
  const transform = useDerivedValue(() => {
    const angulo = (tempo.get() / ciclo) * 2 * Math.PI;
    return [
      { translateX: Math.sin(angulo) * 52 * (indice % 2 === 0 ? 1 : -1) },
      { translateY: (1 - Math.cos(angulo)) * 23 },
    ];
  });
  return (
    <Group transform={transform}>
      <Oval x={mancha.x} y={mancha.y} width={mancha.largura} height={mancha.altura}
        color={mancha.cor[modo]} opacity={opacidadeMancha(mancha.opacidade)}>
        <BlurMask blur={mancha.desfoque / 3} style="normal" respectCTM />
      </Oval>
    </Group>
  );
}

export function CamadaFundo({ receita, modo, largura, altura, mover, grao, capturavel }: PropsCamada) {
  const tempo = useSharedValue(0);
  const atualizar = useCallback((quadro: FrameInfo) => {
    'worklet';
    tempo.set((tempo.get() + (quadro.timeSincePreviousFrame ?? 0)) % 120000);
  }, [tempo]);
  const relogio = useFrameCallback(atualizar, false);
  useEffect(() => {
    relogio.setActive(mover);
    return () => relogio.setActive(false);
  }, [mover, relogio]);

  return (
    <Canvas style={StyleSheet.absoluteFill} android={capturavel ? { surfaceType: 'TextureView' } : undefined}>
      <Fill>
        <LinearGradient start={vec(0, 0)} end={vec(0, altura)}
          colors={receita.gradiente.map(({ cor }) => cor[modo])}
          positions={receita.gradiente.map(({ parada }) => parada)} />
      </Fill>
      <Group transform={[{ scaleX: largura / 390 }, { scaleY: altura / 844 }]}>
        {receita.manchas.map((mancha, indice) => (
          <Mancha key={indice} mancha={mancha} modo={modo} indice={indice} tempo={tempo} />
        ))}
      </Group>
      {grao ? (
        <Fill blendMode="overlay" opacity={opacidadeGrao(modo)}>
          <FractalNoise freqX={graoFundo.tamanho} freqY={graoFundo.tamanho}
            octaves={2} seed={42} tileWidth={0} tileHeight={0} />
        </Fill>
      ) : null}
    </Canvas>
  );
}
