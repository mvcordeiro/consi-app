import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Platform, StyleSheet } from 'react-native';

import { emocaoPorId, principais, useNomesEmocoes, type Emocao } from '@/data/emocoes';
import { nomeDaEmocaoNoIdioma } from '@/data/nomesEmocoesTextos';
import { useMovimentoReduzido } from '@/data/preferencias';
import { useIdioma } from '@/i18n';
import { duration, easing, spaceFixo as space, useCoresSvg } from '@/theme';

import { Texto } from '../Texto';
import { BalaoEmocao, LADO_BALAO, LADO_SVG_BALAO } from './BalaoEmocao';
import { textosInteracoes } from './textosInteracoes';

/**
 * Peças da escolha de emoção ("Leve a emoção até aqui"), usadas na hero da Home e no
 * check-in da tela de pausa: as 7 emoções principais espalhadas (#34), com o nome sempre à
 * vista (em cima de cada balão), e a variação de cada uma, que aparece ao segurar a principal.
 */

const nativo = Platform.OS !== 'web';
const curva = Easing.bezier(...easing.standard);

/** Quanto o balão cresce ao chegar na cabeça (1 = tamanho normal). */
const ESCALA_NA_CABECA = 1.5;
/** Até onde (em px) do centro da cabeça o balão é aceito ao soltar. */
const RAIO_SOLTAR = 80;

/** Raio (em lados do balão) dentro do qual os outros saem da frente do arrastado. */
const RAIO_FUGA = 1.3;

/** Quanto tempo segurando (sem arrastar) mostra a variação. */
const SEGURAR_MS = 400;
/** Até quantos px o dedo pode andar e ainda contar como "segurar". */
const TOLERANCIA_SEGURAR = 8;
/** Altura reservada para o nome em cima do balão. */
const ALTURA_ROTULO = 22;

export type Lugar = {
  x: number;
  y: number;
  tamanho: number;
  /** Leve inclinação do balão, em graus. */
  giro?: number;
};

/** Lugar de cada emoção principal e o da variação dela (pequena, no alto à direita). */
export type LugarArco = Lugar & { variacao: Lugar };

/** Leve inclinação fixa de cada balão (graus), para não parecerem feitos com régua. */
const DESVIOS = [{ g: -4 }, { g: 3 }, { g: -2 }, { g: 2 }, { g: -3 }, { g: 4 }, { g: -2 }];
const SEM_DESVIO = { g: 0 };
/** A variação aparece pequena, encaixada no alto à direita da principal. */
const ESCALA_VARIACAO = 0.6;
/** Onde fica o centro da variação em relação ao centro da principal (fração do lado). */
const VARIACAO_DX = 0.66;
const VARIACAO_DY = -0.58;

/**
 * Pontos de partida fixos (faixa da largura e fração dela/da altura) para as 7 principais, na ordem dos dados: as
 * negativas à esquerda (Triste, Enojado, Ansioso), Tédio no meio e as positivas à direita
 * (De boa, Alegre, Empolgado). As alturas são soltas, para não parecer fileira nem grade.
 */
const SEMENTES = [
  { terco: 0, x: 0.2, y: 0.42 },
  { terco: 0, x: 0.8, y: 0.02 },
  { terco: 0, x: 0.5, y: 0.84 },
  { terco: 1, x: 0.5, y: 0.6 },
  { terco: 2, x: 0.3, y: 0.97 },
  { terco: 2, x: 0.2, y: 0.12 },
  { terco: 2, x: 0.8, y: 0.3 },
];
/** Faixas da largura (fração da tela) de cada grupo: negativas, Tédio, positivas. */
const FAIXAS = [
  [0, 0.36],
  [0.36, 0.64],
  [0.64, 1],
];

/**
 * Espalha as principais pela área de forma solta, mas sempre igual: parte das sementes e afasta
 * quem estiver perto até que nenhum balão, nome ou variação (com o nome dela) encoste no de outra
 * emoção. Os balões ficam no tamanho normal; o nome fica em cima de cada um.
 */
export function espalharLugares(n: number, largura: number, topo: number, fundo: number): LugarArco[] {
  const margem = space[12];
  const tamanho = LADO_BALAO;
  const lado = LADO_SVG_BALAO;
  const tamVar = tamanho * ESCALA_VARIACAO;
  const ladoVar = (LADO_SVG_BALAO * tamVar) / LADO_BALAO;
  const vdx = lado * VARIACAO_DX;
  const vdy = lado * VARIACAO_DY;
  // limites para o centro de cada balão: cabe a variação (com o nome) no alto à direita
  const xMin = margem + lado / 2;
  const xMax = Math.max(xMin, largura - margem - (vdx + ladoVar / 2));
  const yMin = topo - vdy + ladoVar / 2 + ALTURA_ROTULO;
  const yMax = Math.max(yMin, fundo - lado / 2 - space[8]);
  // cada emoção fica no seu terço da largura: negativas à esquerda, Tédio no meio, positivas à direita
  const faixa = (i: number) => {
    const [a, b] = FAIXAS[(SEMENTES[i % SEMENTES.length] ?? { terco: 1 }).terco] ?? [0, 1];
    const lo = Math.max(xMin, largura * a + lado / 2);
    const hi = Math.min(xMax, largura * b - lado / 2);
    return hi >= lo ? { lo, hi } : { lo: (lo + hi) / 2, hi: (lo + hi) / 2 };
  };
  // cada emoção ocupa três discos: o balão, o nome e a variação com o nome dela
  const discos = [
    { dx: 0, dy: 0, r: lado / 2 },
    { dx: 0, dy: -lado / 2 - ALTURA_ROTULO / 2, r: ALTURA_ROTULO + 6 },
    { dx: vdx, dy: vdy - ALTURA_ROTULO / 2, r: ladoVar / 2 + ALTURA_ROTULO / 2 },
  ];
  const c = Array.from({ length: n }, (_, i) => {
    const s = SEMENTES[i % SEMENTES.length] ?? { x: 0.5, y: 0.5 };
    const fx = faixa(i);
    return { x: fx.lo + (fx.hi - fx.lo) * s.x, y: yMin + (yMax - yMin) * s.y };
  });
  for (let volta = 0; volta < 200; volta++) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        for (const a of discos) {
          for (const b of discos) {
            const ax = c[i].x + a.dx;
            const ay = c[i].y + a.dy;
            const bx = c[j].x + b.dx;
            const by = c[j].y + b.dy;
            const d = Math.max(0.01, Math.hypot(bx - ax, by - ay));
            const falta = a.r + b.r - d;
            if (falta <= 0) continue;
            const ux = (bx - ax) / d;
            const uy = (by - ay) / d;
            c[i].x -= (ux * falta) / 2;
            c[i].y -= (uy * falta) / 2;
            c[j].x += (ux * falta) / 2;
            c[j].y += (uy * falta) / 2;
          }
        }
      }
    }
    for (const [i, p] of c.entries()) {
      const fx = faixa(i);
      p.x = Math.min(fx.hi, Math.max(fx.lo, p.x));
      p.y = Math.min(yMax, Math.max(yMin, p.y));
    }
  }
  return c.map((centro, i) => {
    const g = (DESVIOS[i % DESVIOS.length] ?? SEM_DESVIO).g;
    // A variação fica do lado de dentro da tela: à direita na metade esquerda, à esquerda na direita.
    const sentido = centro.x > largura / 2 ? -1 : 1;
    const cv = { x: centro.x + vdx * sentido, y: centro.y + vdy };
    return {
      x: centro.x - lado / 2,
      y: centro.y - lado / 2,
      tamanho,
      giro: g,
      variacao: { x: cv.x - ladoVar / 2, y: cv.y - ladoVar / 2, tamanho: tamVar, giro: -g / 2 },
    };
  });
}

/**
 * Espalha as emoções numa grade com folga e sorteia quase tudo: o número de colunas (entre
 * as opções que deixam os balões grandes), quais células ficam vazias, qual emoção vai em
 * cada célula e a posição dentro dela. Os balões não se sobrepõem (cada um fica na sua célula)
 * e diminuem se a tela for baixa.
 */
export function sortearLugares(n: number, largura: number, topo: number, fundo: number): Lugar[] {
  const margem = space[8];
  const areaL = largura - margem * 2;
  const areaA = Math.max(1, fundo - topo);
  const opcoes = [3, 4].map((colunas) => {
    const linhas = Math.ceil(n / colunas);
    return { colunas, linhas, celula: Math.min(areaL / colunas, areaA / linhas) };
  });
  const maior = Math.max(...opcoes.map((o) => o.celula));
  const boas = opcoes.filter((o) => o.celula >= maior * 0.85);
  const { colunas, linhas } = boas[Math.floor(Math.random() * boas.length)];
  const cw = areaL / colunas;
  const ch = areaA / linhas;
  const tamanho = Math.min(LADO_BALAO, Math.min(cw, ch) * 0.8);
  const lado = (LADO_SVG_BALAO * tamanho) / LADO_BALAO;

  const embaralhar = <T,>(lista: T[]) => {
    for (let i = lista.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lista[i], lista[j]] = [lista[j], lista[i]];
    }
    return lista;
  };
  const celulas = embaralhar(Array.from({ length: colunas * linhas }, (_, i) => i)).slice(0, n);
  // cada fileira ganha um deslocamento próprio, para não parecer uma grade
  const desvioLinha = Array.from({ length: linhas }, () => (Math.random() - 0.5) * 0.5);
  return celulas.map((c) => {
    const col = c % colunas;
    const lin = Math.floor(c / colunas);
    const folgaX = Math.max(0, cw - lado);
    const folgaY = Math.max(0, ch - lado);
    const fx = Math.min(1, Math.max(0, 0.5 + desvioLinha[lin] + (Math.random() - 0.5) * 0.9));
    const fy = Math.random();
    return { x: margem + col * cw + folgaX * fx, y: topo + lin * ch + folgaY * fy, tamanho };
  });
}

type Props = {
  emocao: Emocao;
  indice: number;
  lugar: Lugar;
  cabeca: { x: number; y: number };
  aparecer: Animated.Value;
  /** Proximidade compartilhada com a tela (para apagar a instrução). */
  aproximacao: Animated.Value;
  selecionada: boolean;
  travado: boolean;
  /** Opacidade quando não está selecionado (muda com animação). Na Home, 50%. */
  opacidade?: number;
  onSelecionar: () => void;
  onArrastando: (a: boolean) => void;
  onSoltarNaCabeca: () => void;
  /** Segurar sem arrastar (ou tocar): mostra a variação. */
  onSegurar?: () => void;
  /** Nome da variação, para o leitor de tela. */
  nomeVariacao?: string;
  /** Quanto o balão foi empurrado para sair da frente de outro que está sendo arrastado. */
  fuga?: Animated.ValueXY;
  /** Onde está o centro do balão durante o arraste (null ao soltar). */
  onMover?: (p: { x: number; y: number } | null) => void;
};

export function BalaoArrastavel({
  emocao,
  indice,
  lugar,
  cabeca,
  aparecer,
  aproximacao,
  selecionada,
  travado,
  opacidade = 0.5,
  onSelecionar,
  onArrastando,
  onSoltarNaCabeca,
  onSegurar,
  nomeVariacao,
  fuga,
  onMover,
}: Props) {
  useNomesEmocoes();
  const { idioma } = useIdioma();
  const texto = textosInteracoes[idioma];
  const nome = nomeDaEmocaoNoIdioma(emocao, idioma);
  const svg = useCoresSvg();
  const parado = useMovimentoReduzido();
  const [pan] = useState(() => new Animated.ValueXY({ x: 0, y: 0 }));
  // 0 = onde começou o arraste, 1 = em cima da cabeça. O balão cresce conforme se aproxima.
  const [perto] = useState(() => new Animated.Value(0));
  const [realce] = useState(() => new Animated.Value(0));
  const [base] = useState(() => new Animated.Value(opacidade));
  // 1 = parado, 0,6 = sendo arrastado (o nome esmaece um pouco)
  const [arrastando] = useState(() => new Animated.Value(1));
  const lado = (LADO_SVG_BALAO * lugar.tamanho) / LADO_BALAO;
  const centro = { x: lugar.x + lado / 2, y: lugar.y + lado / 2 };
  // na cabeça, o balão chega a 1,5 × o tamanho do Figma, mesmo que na grade esteja menor
  const escalaFinal = (ESCALA_NA_CABECA * LADO_BALAO) / lugar.tamanho;
  // As funções da tela mudam a cada render (na pausa, o timer re-renderiza várias vezes por segundo).
  // Guardadas aqui, o PanResponder não é recriado no meio do arraste, o que cancelava o gesto.
  const acoes = useRef({ onSelecionar, onArrastando, onSoltarNaCabeca, onSegurar, onMover });
  useEffect(() => {
    acoes.current = { onSelecionar, onArrastando, onSoltarNaCabeca, onSegurar, onMover };
  });
  const segurar = useRef<ReturnType<typeof setTimeout> | null>(null);
  const soltarTimer = useCallback(() => {
    if (segurar.current) clearTimeout(segurar.current);
    segurar.current = null;
  }, []);
  useEffect(() => soltarTimer, [soltarTimer]);

  useEffect(() => {
    Animated.timing(realce, {
      toValue: selecionada ? 1 : 0,
      duration: duration.base,
      easing: curva,
      useNativeDriver: nativo,
    }).start();
  }, [selecionada, realce]);

  useEffect(() => {
    Animated.timing(base, { toValue: opacidade, duration: duration.slow, easing: curva, useNativeDriver: nativo }).start();
  }, [opacidade, base]);

  const responder = useMemo(() => {
    const distanciaInicial = Math.max(1, Math.hypot(centro.x - cabeca.x, centro.y - cabeca.y));
    const proximidade = (dx: number, dy: number) =>
      Math.min(1, Math.max(0, 1 - Math.hypot(centro.x + dx - cabeca.x, centro.y + dy - cabeca.y) / distanciaInicial));
    const voltar = () => {
      acoes.current.onArrastando(false);
      acoes.current.onMover?.(null);
      Animated.parallel([
        Animated.timing(arrastando, { toValue: 1, duration: duration.base, easing: curva, useNativeDriver: nativo }),
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: nativo, bounciness: 6 }),
        Animated.spring(perto, { toValue: 0, useNativeDriver: nativo, bounciness: 6 }),
        Animated.timing(aproximacao, { toValue: 0, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
      ]).start();
    };
    // `acoes.current` só é lido dentro dos handlers do gesto, nunca durante o render.
    // eslint-disable-next-line react-hooks/refs
    return PanResponder.create({
      onStartShouldSetPanResponder: () => !travado,
      onMoveShouldSetPanResponder: () => !travado,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        Animated.timing(arrastando, { toValue: 0.6, duration: duration.fast, easing: curva, useNativeDriver: nativo }).start();
        acoes.current.onSelecionar();
        acoes.current.onArrastando(true);
        soltarTimer();
        if (acoes.current.onSegurar) {
          segurar.current = setTimeout(() => {
            segurar.current = null;
            acoes.current.onSegurar?.();
          }, SEGURAR_MS);
        }
      },
      onPanResponderMove: (_, g) => {
        if (Math.hypot(g.dx, g.dy) > TOLERANCIA_SEGURAR) soltarTimer();
        pan.setValue({ x: g.dx, y: g.dy });
        acoes.current.onMover?.({ x: centro.x + g.dx, y: centro.y + g.dy });
        const p = proximidade(g.dx, g.dy);
        perto.setValue(p);
        aproximacao.setValue(p);
      },
      onPanResponderRelease: (_, g) => {
        // um toque rápido, sem arrastar, também mostra a variação
        const tocou = !!segurar.current && Math.hypot(g.dx, g.dy) <= TOLERANCIA_SEGURAR;
        soltarTimer();
        if (tocou) acoes.current.onSegurar?.();
        const dx = centro.x + g.dx - cabeca.x;
        const dy = centro.y + g.dy - cabeca.y;
        if (Math.hypot(dx, dy) <= RAIO_SOLTAR) {
          Animated.parallel([
            Animated.timing(pan, {
              toValue: { x: cabeca.x - centro.x, y: cabeca.y - centro.y },
              duration: duration.base,
              easing: curva,
              useNativeDriver: nativo,
            }),
            Animated.timing(perto, { toValue: 1, duration: duration.base, easing: curva, useNativeDriver: nativo }),
          ]).start();
          acoes.current.onMover?.(null);
          acoes.current.onSoltarNaCabeca();
        } else {
          voltar();
        }
      },
      onPanResponderTerminate: () => {
        soltarTimer();
        voltar();
      },
    });
  }, [pan, perto, arrastando, aproximacao, travado, centro.x, centro.y, cabeca.x, cabeca.y, soltarTimer]);

  // Os balões surgem em sequência (fade + leve zoom), um pouco depois do anterior.
  const atraso = indice * 0.03;
  const progresso = aparecer.interpolate({
    inputRange: [0, Math.min(0.6, atraso), Math.min(1, atraso + 0.4)],
    outputRange: [0, 0, 1],
    extrapolate: 'clamp',
  });
  const crescer = perto.interpolate({ inputRange: [0, 1], outputRange: [1, escalaFinal] });
  // `opacidade` normalmente; 100% quando tocado/selecionado
  const opacidadeAtual = Animated.add(base, Animated.multiply(Animated.subtract(1, base), realce));

  return (
    <Animated.View
      {...responder.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel={nome}
      accessibilityHint={texto.arrastarEmocao}
      accessibilityActions={[
        { name: 'activate', label: texto.registrar(nome) },
        ...(onSegurar && nomeVariacao ? [{ name: 'longpress', label: texto.mostrar(nomeVariacao) }] : []),
      ]}
      onAccessibilityAction={(ev) => (ev.nativeEvent.actionName === 'longpress' ? onSegurar?.() : onSoltarNaCabeca())}
      // na web, passar o cursor também mostra a variação
      onPointerEnter={Platform.OS === 'web' && onSegurar ? () => onSegurar() : undefined}
      style={[
        styles.balao,
        {
          left: lugar.x,
          top: lugar.y,
          width: lado,
          height: lado,
          zIndex: selecionada ? 2 : 1,
          opacity: progresso,
          transform: [
            { translateX: fuga ? Animated.add(pan.x, fuga.x) : pan.x },
            { translateY: fuga ? Animated.add(pan.y, fuga.y) : pan.y },
            { scale: progresso.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
          ],
        },
      ]}
    >
      {/* O nome fica sempre à vista (#34) e anda junto com o balão; ao arrastar, esmaece um pouco. */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.nome,
          {
            bottom: lado - (lado - lugar.tamanho) / 2 + space[4],
            opacity: Animated.multiply(
              opacidadeAtual,
              Animated.multiply(
                arrastando,
                perto.interpolate({ inputRange: [0.6, 0.9], outputRange: [1, 0], extrapolate: 'clamp' }),
              ),
            ),
          },
        ]}
      >
        <Texto
          estilo={selecionada ? 'Texto/Botões e rótulos' : 'Texto/Pequeno'}
          cor={svg.corTraco}
          style={styles.centro}
          numberOfLines={1}
        >
          {nome}
        </Texto>
      </Animated.View>
      <Animated.View
        style={{
          opacity: opacidadeAtual,
          // a leve inclinação some com o movimento reduzido
          transform: [{ scale: crescer }, { rotate: `${parado ? 0 : (lugar.giro ?? 0)}deg` }],
        }}
      >
        <BalaoEmocao
          Svg={emocao.Svg}
          Textura={emocao.Textura}
          circulo={emocao.circulo}
          tamanho={lugar.tamanho}
          deriva
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  balao: { position: 'absolute' },
  nome: { position: 'absolute', left: -40, right: -40 },
  centro: { textAlign: 'center' },
});

type PropsEscolha = {
  lugares: LugarArco[];
  cabeca: { x: number; y: number };
  aparecer: Animated.Value;
  aproximacao: Animated.Value;
  selecionada: string | null;
  travado: boolean;
  /** Opacidade de cada balão quando não está selecionado. */
  opacidade: number;
  onSelecionar: (id: string) => void;
  onArrastando: (a: boolean) => void;
  onSoltar: (e: Emocao) => void;
};

/**
 * As 7 emoções principais espalhadas e, ao selecionar uma delas (tocar, segurar ou arrastar), a variação dela, menor,
 * no alto à direita dela. Só uma variação fica aberta por vez. Ao arrastar uma, as vizinhas saem da frente.
 */
export function EscolhaEmocoes({ lugares, opacidade, onSelecionar, onSoltar, selecionada, ...comum }: PropsEscolha) {
  const [aberta, setAberta] = useState<string | null>(null);
  const { idioma } = useIdioma();
  useNomesEmocoes();
  const [mostrar] = useState(() => new Animated.Value(0));
  const parado = useMovimentoReduzido();
  // um deslocamento por principal (a variação aberta anda junto com a dela)
  const [fugas] = useState(() => principais.map(() => new Animated.ValueXY({ x: 0, y: 0 })));
  const empurradas = useRef(new Set<number>());
  const mover = useCallback(
    (arrastada: number, p: { x: number; y: number } | null) => {
      const lado = LADO_SVG_BALAO;
      const raio = lado * RAIO_FUGA;
      const molaPara = (i: number, x: number, y: number) =>
        Animated.spring(fugas[i], { toValue: { x, y }, useNativeDriver: nativo, speed: 14, bounciness: 4 }).start();
      lugares.forEach((l, i) => {
        if (i === arrastada) return;
        const cx = l.x + lado / 2;
        const cy = l.y + lado / 2;
        const d = p ? Math.hypot(cx - p.x, cy - p.y) : Infinity;
        if (p && !parado && d < raio) {
          // empurra para longe do balão arrastado, na linha entre os centros
          const f = raio - d;
          const ux = d > 0.5 ? (cx - p.x) / d : 1;
          const uy = d > 0.5 ? (cy - p.y) / d : 0;
          empurradas.current.add(i);
          molaPara(i, ux * f, uy * f);
        } else if (empurradas.current.has(i)) {
          empurradas.current.delete(i);
          molaPara(i, 0, 0);
        }
      });
    },
    [fugas, lugares, parado],
  );
  useEffect(() => {
    mostrar.setValue(0);
    if (aberta) Animated.timing(mostrar, { toValue: 1, duration: duration.base, easing: curva, useNativeDriver: nativo }).start();
  }, [aberta, mostrar]);

  return (
    <>
      {principais.map((e, i) => {
        const lugar = lugares[i];
        if (!lugar) return null;
        const v = e.variacao ? emocaoPorId(e.variacao) : undefined;
        return [
          <BalaoArrastavel
            key={e.id}
            emocao={e}
            indice={i}
            lugar={lugar}
            selecionada={selecionada === e.id}
            opacidade={aberta && aberta !== e.id ? opacidade * 0.6 : opacidade}
            // Selecionar a principal (tocar ou começar a arrastar) já abre a variação dela.
            onSelecionar={() => {
              onSelecionar(e.id);
              if (v) setAberta(e.id);
            }}
            onSoltarNaCabeca={() => onSoltar(e)}
            onSegurar={v ? () => setAberta(e.id) : undefined}
            nomeVariacao={v ? nomeDaEmocaoNoIdioma(v, idioma) : undefined}
            fuga={fugas[i]}
            onMover={(p) => mover(i, p)}
            {...comum}
          />,
          aberta === e.id && v ? (
            <BalaoArrastavel
              key={v.id}
              emocao={v}
              indice={0}
              lugar={lugar.variacao}
              selecionada={selecionada === v.id}
              opacidade={opacidade}
              onSelecionar={() => onSelecionar(v.id)}
              onSoltarNaCabeca={() => onSoltar(v)}
              fuga={fugas[i]}
              onMover={(p) => mover(i, p)}
              {...comum}
              aparecer={mostrar}
            />
          ) : null,
        ];
      })}
    </>
  );
}
