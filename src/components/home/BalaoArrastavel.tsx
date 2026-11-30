import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Platform, StyleSheet } from 'react-native';

import { emocaoPorId, principais, useNomesEmocoes, type Emocao } from '@/data/emocoes';
import { useMovimentoReduzido } from '@/data/preferencias';
import { duration, easing, spaceFixo as space, useCoresSvg } from '@/theme';

import { Texto } from '../Texto';
import { BalaoEmocao, LADO_BALAO, LADO_SVG_BALAO } from './BalaoEmocao';

/**
 * Peças da escolha de emoção ("Leve a emoção até aqui"), usadas na hero da Home e no
 * check-in da tela de pausa: o arco das 7 emoções principais (#34), com o nome sempre à
 * vista (em cima de cada balão), e a variação de cada uma, que aparece ao segurar a principal.
 */

const nativo = Platform.OS !== 'web';
const curva = Easing.bezier(...easing.standard);

/** Quanto o balão cresce ao chegar na cabeça (1 = tamanho normal). */
const ESCALA_NA_CABECA = 1.5;
/** Até onde (em px) do centro da cabeça o balão é aceito ao soltar. */
const RAIO_SOLTAR = 80;

/** Quanto tempo segurando (sem arrastar) mostra a variação. */
const SEGURAR_MS = 400;
/** Até quantos px o dedo pode andar e ainda contar como "segurar". */
const TOLERANCIA_SEGURAR = 8;
/** Altura reservada para o nome em cima do balão. */
const ALTURA_ROTULO = 22;
/** A variação é um pouco menor que a principal. */
const ESCALA_VARIACAO = 0.78;

export type Lugar = {
  x: number;
  y: number;
  tamanho: number;
  /** Leve inclinação do balão, em graus. */
  giro?: number;
};

/** Lugar de cada emoção principal no arco e o da variação dela (para dentro do arco). */
export type LugarArco = Lugar & { variacao: Lugar };

/**
 * Desvios fixos de cada posição do arco, para ele não parecer feito com régua: raio (fração do
 * raio), posição ao longo do arco (fração do espaço entre vizinhos) e inclinação (graus).
 * São sempre os mesmos, então o arco não muda de um render para outro.
 */
const DESVIOS = [
  { r: -0.02, a: 0.04, g: -4 },
  { r: 0.03, a: -0.05, g: 3 },
  { r: -0.01, a: 0.03, g: -2 },
  { r: 0.03, a: 0, g: 2 },
  { r: -0.02, a: -0.04, g: -3 },
  { r: 0.02, a: 0.05, g: 4 },
  { r: -0.03, a: -0.03, g: -2 },
];
const SEM_DESVIO = { r: 0, a: 0, g: 0 };
/** Espaço mínimo, ao longo do arco, entre os centros de dois vizinhos (balão + nome + folga). */
const FOLGA_VIZINHOS = 24;

/**
 * As principais num arco aberto para baixo, logo acima do boneco: a primeira na ponta esquerda,
 * a última na direita, as do meio no alto. Os balões ficam no tamanho normal e são espalhados por
 * igual ao longo da curva (pela distância, não pelo ângulo); a curva fica tão alta quanto for
 * preciso para nenhum balão ou nome encostar no vizinho. O nome fica em cima de cada balão.
 */
export function arcoLugares(n: number, largura: number, topo: number, fundo: number): LugarArco[] {
  const margem = space[12];
  const tamanho = LADO_BALAO;
  const lado = LADO_SVG_BALAO;
  const cx = largura / 2;
  // o balão de baixo encosta na área do boneco: a proximidade vem daqui, não de encolher os balões
  const base = fundo - lado / 2;
  const rx = Math.max(1, (largura - margem * 2 - lado) / 2);
  const espaco = lado + ALTURA_ROTULO + FOLGA_VIZINHOS;
  const precisa = espaco * Math.max(1, n - 1);
  const alturaLivre = Math.max(1, base - lado / 2 - ALTURA_ROTULO - topo);
  // comprimento da meia elipse (Ramanujan) para achar a altura que dá o espaço necessário
  const meiaElipse = (ry: number) =>
    (Math.PI / 2) * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  let ry = rx * 0.6;
  while (meiaElipse(ry) < precisa && ry < alturaLivre) ry += 4;
  ry = Math.min(ry, alturaLivre);

  // pontos da curva com o comprimento acumulado, para espalhar por distância
  const AMOSTRAS = 240;
  const pontos = Array.from({ length: AMOSTRAS + 1 }, (_, k) => {
    const t = (Math.PI * k) / AMOSTRAS;
    return { t, x: -rx * Math.cos(t), y: -ry * Math.sin(t) };
  });
  const acumulado = [0];
  for (let k = 1; k <= AMOSTRAS; k++) {
    acumulado.push(acumulado[k - 1] + Math.hypot(pontos[k].x - pontos[k - 1].x, pontos[k].y - pontos[k - 1].y));
  }
  const total = acumulado[AMOSTRAS];
  const passo = total / Math.max(1, n - 1);
  const anguloEm = (d: number) => {
    const alvo = Math.min(total, Math.max(0, d));
    const k = Math.max(1, acumulado.findIndex((v) => v >= alvo));
    const f = (alvo - acumulado[k - 1]) / Math.max(1e-6, acumulado[k] - acumulado[k - 1]);
    return pontos[k - 1].t + (pontos[k].t - pontos[k - 1].t) * f;
  };

  const tamVar = tamanho * ESCALA_VARIACAO;
  const ladoVar = (LADO_SVG_BALAO * tamVar) / LADO_BALAO;
  return Array.from({ length: n }, (_, i) => {
    const desvio = DESVIOS[i % DESVIOS.length] ?? SEM_DESVIO;
    const a = anguloEm(passo * (i + desvio.a));
    const k = 1 + desvio.r;
    const centro = { x: cx - rx * k * Math.cos(a), y: base - ry * k * Math.sin(a) };
    // a variação vai para dentro do arco, na direção do centro da elipse, longe dos vizinhos
    const dx = cx - centro.x;
    const dy = base - centro.y;
    const d = Math.max(1, Math.hypot(dx, dy));
    const dist = lado / 2 + ladoVar / 2 + ALTURA_ROTULO;
    const cv = { x: centro.x + (dx / d) * dist, y: centro.y + (dy / d) * dist };
    return {
      x: centro.x - lado / 2,
      y: centro.y - lado / 2,
      tamanho,
      giro: desvio.g,
      variacao: { x: cv.x - ladoVar / 2, y: cv.y - ladoVar / 2, tamanho: tamVar, giro: -desvio.g / 2 },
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
}: Props) {
  useNomesEmocoes();
  const svg = useCoresSvg();
  const parado = useMovimentoReduzido();
  const [pan] = useState(() => new Animated.ValueXY({ x: 0, y: 0 }));
  // 0 = onde começou o arraste, 1 = em cima da cabeça. O balão cresce conforme se aproxima.
  const [perto] = useState(() => new Animated.Value(0));
  const [realce] = useState(() => new Animated.Value(0));
  const [base] = useState(() => new Animated.Value(opacidade));
  const lado = (LADO_SVG_BALAO * lugar.tamanho) / LADO_BALAO;
  const centro = { x: lugar.x + lado / 2, y: lugar.y + lado / 2 };
  // na cabeça, o balão chega a 1,5 × o tamanho do Figma, mesmo que na grade esteja menor
  const escalaFinal = (ESCALA_NA_CABECA * LADO_BALAO) / lugar.tamanho;
  // As funções da tela mudam a cada render (na pausa, o timer re-renderiza várias vezes por segundo).
  // Guardadas aqui, o PanResponder não é recriado no meio do arraste, o que cancelava o gesto.
  const acoes = useRef({ onSelecionar, onArrastando, onSoltarNaCabeca, onSegurar });
  useEffect(() => {
    acoes.current = { onSelecionar, onArrastando, onSoltarNaCabeca, onSegurar };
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
      Animated.parallel([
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
  }, [pan, perto, aproximacao, travado, centro.x, centro.y, cabeca.x, cabeca.y, soltarTimer]);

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
      accessibilityLabel={emocao.nome}
      accessibilityHint="Arraste até a cabeça do boneco para registrar"
      accessibilityActions={[
        { name: 'activate', label: `Registrar ${emocao.nome}` },
        ...(onSegurar && nomeVariacao ? [{ name: 'longpress', label: `Mostrar ${nomeVariacao}` }] : []),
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
            { translateX: pan.x },
            { translateY: pan.y },
            { scale: progresso.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
          ],
        },
      ]}
    >
      {/* O nome fica sempre à vista, em cima do balão (#34); some quando o balão chega na cabeça. */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.nome,
          {
            bottom: lado - (lado - lugar.tamanho) / 2 + space[4],
            opacity: Animated.multiply(
              opacidadeAtual,
              perto.interpolate({ inputRange: [0, 0.5], outputRange: [1, 0], extrapolate: 'clamp' }),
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
          {emocao.nome}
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
 * As 7 emoções principais no arco e, ao segurar (ou tocar) uma delas, a variação dela, menor,
 * logo ao lado (para dentro do arco). Só uma variação fica aberta por vez.
 */
export function EscolhaEmocoes({ lugares, opacidade, onSelecionar, onSoltar, selecionada, ...comum }: PropsEscolha) {
  const [aberta, setAberta] = useState<string | null>(null);
  const [mostrar] = useState(() => new Animated.Value(0));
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
            onSelecionar={() => onSelecionar(e.id)}
            onSoltarNaCabeca={() => onSoltar(e)}
            onSegurar={v ? () => setAberta(e.id) : undefined}
            nomeVariacao={v?.nome}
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
              {...comum}
              aparecer={mostrar}
            />
          ) : null,
        ];
      })}
    </>
  );
}
