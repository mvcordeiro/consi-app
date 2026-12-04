import { useId } from 'react';

import { graoFundo, opacidadeGrao, opacidadeMancha, type ReceitaFundo } from '@/theme/fundos';
import type { Modo } from '@/theme/tokens';

type Props = {
  receita: ReceitaFundo;
  modo: Modo;
  largura: number;
  altura: number;
  mover: boolean;
  grao: boolean;
  capturavel?: boolean;
};

const CICLOS = [24, 30, 40, 20];
const MOVIMENTO = `
  @keyframes consi-deriva {
    0%, 100% { transform: translate(0, 0); }
    25% { transform: translate(64px, 26px); }
    50% { transform: translate(0, 52px); }
    75% { transform: translate(-64px, 26px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .consi-mancha { animation: none !important; }
  }
`;

export function CamadaFundo({ receita, modo, mover, grao }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '-');
  return (
    <svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 390 844"
      preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, isolation: 'isolate' }}>
      <style>{MOVIMENTO}</style>
      <defs>
        <linearGradient id={`${id}-base`} x2="0%" y2="100%">
          {receita.gradiente.map(({ parada, cor }) => (
            <stop key={parada} offset={parada} stopColor={cor[modo]} />
          ))}
        </linearGradient>
        {receita.manchas.map(({ cor }, i) => (
          <radialGradient key={i} id={`${id}-mancha-${i}`}>
            <stop offset="0%" stopColor={cor[modo]} />
            <stop offset="42%" stopColor={cor[modo]} stopOpacity={0.94} />
            <stop offset="100%" stopColor={cor[modo]} stopOpacity={0} />
          </radialGradient>
        ))}
        <filter id={`${id}-grao`}>
          <feTurbulence type="fractalNoise" baseFrequency={graoFundo.tamanho} numOctaves={2} seed={42} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="390" height="844" fill={`url(#${id}-base)`} />
      {receita.manchas.map((m, i) => (
        <ellipse key={i} className="consi-mancha" cx={m.x + m.largura / 2} cy={m.y + m.altura / 2}
          rx={(m.largura + m.desfoque) / 2} ry={(m.altura + m.desfoque) / 2}
          fill={`url(#${id}-mancha-${i})`} opacity={opacidadeMancha(m.opacidade)}
          style={{
            animation: `consi-deriva ${CICLOS[i % CICLOS.length]}s ease-in-out infinite`,
            animationPlayState: mover ? 'running' : 'paused',
            animationDirection: i % 2 === 0 ? 'normal' : 'reverse',
          }} />
      ))}
      {grao ? (
        <rect width="390" height="844" filter={`url(#${id}-grao)`}
          opacity={opacidadeGrao(modo)} style={{ mixBlendMode: 'overlay' }} />
      ) : null}
    </svg>
  );
}
