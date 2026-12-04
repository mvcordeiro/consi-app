import { vidroPorModo } from './vidro';

/**
 * Tokens do Design System do Consi — espelho das coleções de variáveis do Figma
 * (arquivo "Consi - Design System", página "00 Variáveis").
 *
 *   00 Primitives      → `primitivas`       (valores brutos; não use direto nas telas)
 *   01 Color           → `coresPorModo`     (modos Dark e Light; cada variável é um alias de primitivo)
 *   02 Space & Shape   → `space`, `inset`, `gap`, `radius`, `borderWidth`, `size`
 *   03 Elevation       → `elevacaoPorModo`  (modos Dark e Light)
 *   04 Typography      → ver tipografia.ts
 *   05 Motion          → `duration`, `easing`
 *
 * Regra do produto: laranja como acento no modo Light e azul no Dark.
 * Os nomes seguem os caminhos do Figma: `action/primary/default` → `cores.action.primary.default`.
 * Nas telas, pegue as cores com `useTema()` (ver tema.tsx), nunca direto daqui.
 */

// ─── 00 Primitives ──────────────────────────────────────────────────────────
export const primitivas = {
  neutral: {
    0: '#FFFFFF',
    50: '#F5F5F4',
    100: '#E8E8E6',
    150: '#E5E5E2',
    200: '#D1D1CE',
    300: '#B0B0AC',
    400: '#8A8A86',
    500: '#666663',
    600: '#4D4D4B',
    700: '#3B3B3A',
    800: '#2F2F2F',
    900: '#222222',
    950: '#161616',
  },
  orange: {
    50: '#FFF7E8',
    100: '#FEECC6',
    200: '#FDDB94',
    300: '#FCC85F',
    400: '#FBB93F',
    500: '#FAAA27',
    600: '#D98A0F',
    700: '#AB6A0A',
    800: '#7E4D08',
    900: '#523205',
  },
  blue: {
    50: '#EEF1FD',
    100: '#DAE0FA',
    200: '#B5C1F5',
    300: '#8FA1F0',
    400: '#6A82EA',
    500: '#4362E5',
    600: '#2F4ACB',
    700: '#2339A0',
    800: '#1A2B77',
    900: '#111D4F',
    950: '#0B1438',
  },
  sage: {
    50: '#F3F8F7',
    100: '#E6F0EF',
    200: '#D8E7E5',
    300: '#C9DDDB',
    400: '#A9C5C2',
    500: '#86A8A5',
    600: '#678684',
    700: '#4D6665',
    800: '#374847',
    900: '#243030',
  },
  red: { 100: '#FDE8E9', 300: '#F2A0A3', 500: '#E5484D', 700: '#A82A2F', 900: '#4A1518' },
  green: { 100: '#E3F4EA', 300: '#8FD4AE', 500: '#3FA66B', 700: '#2A7449', 900: '#12341F' },
  overlay: {
    'black-60': '#00000099',
    'black-40': '#16161666',
    'black-42': '#0000006B',
    'white-16': '#FFFFFF29',
  },
} as const;

const { neutral, orange, blue, sage, red, green, overlay } = primitivas;

// ─── 01 Color (modos Dark e Light) ──────────────────────────────────────────
export type Modo = 'dark' | 'light';

const vidroDark = vidroPorModo.dark;
const vidroLight = vidroPorModo.light;

/*
 * Redesign 2.0.0: superfícies (raised, selected, disabled) e ações (action/*) são vidro,
 * por cima dos fundos granulados. A tinta sólida dos acentos fica em `tinta`, para
 * emoções, ilustrações e traços (ícones, cursores, bordas de seleção).
 */
const dark = {
  vidro: vidroDark,
  /** Acentos sólidos: Premos, ilustrações e traços. Nunca como fundo de componente. */
  tinta: {
    primary: { default: blue[500], hover: blue[600], pressed: blue[700] },
    secondary: { default: orange[500], hover: orange[400], pressed: orange[600] },
  },
  bg: {
    base: neutral[950],
    raised: vidroDark.base,
    sunken: neutral[950],
    brand: neutral[950],
    'brand-raised': vidroDark.base,
    /** Fundo de item selecionado (Filtro ativo, etiquetas de emoção, reação escolhida). */
    selected: vidroDark['primario-ativo'],
    inverse: neutral[0],
    scrim: overlay['black-60'],
    /** Véu acima do grão e abaixo do conteúdo sobre gradientes. */
    'gradient-scrim': overlay['black-42'],
    disabled: vidroDark.suave,
    // 2.0.0: tons suaves são vidro tingido (o fundo granulado aparece por trás)
    'success-subtle': `${green[500]}4D`,
    'warning-subtle': `${orange[500]}4D`,
    'error-subtle': `${red[500]}4D`,
    'info-subtle': `${blue[500]}4D`,
  },
  text: {
    primary: neutral[0],
    secondary: neutral[100],
    tertiary: neutral[150],
    disabled: neutral[500],
    accent: blue[100],
    link: blue[50],
    'on-primary': neutral[0],
    'on-secondary': neutral[0],
    'on-accent': neutral[0],
    'on-neutral': neutral[950],
    'on-inverse': neutral[950],
    /** Texto sobre action/primary/pressed (dia selecionado do calendário). */
    'on-pressed': neutral[0],
  },
  icon: {
    primary: neutral[0],
    secondary: neutral[300],
  },
  action: {
    primary: { default: vidroDark.primario, hover: vidroDark['primario-ativo'], pressed: vidroDark['primario-ativo'] },
    secondary: { default: vidroDark.secundario, hover: vidroDark['secundario-ativo'], pressed: vidroDark['secundario-ativo'] },
    neutral: { default: neutral[100], hover: neutral[200], pressed: neutral[300] },
    disabled: vidroDark.suave,
  },
  border: {
    subtle: neutral[600],
    default: neutral[300],
    focus: blue[200],
    disabled: neutral[600],
  },
  feedback: {
    error: red[300],
    success: green[300],
    warning: orange[300],
    info: blue[300],
  },
  decor: {
    sage: sage[300],
    accent: blue[500],
  },
  /** Timer flutuante por cima dos apps: igual nos dois modos, como o desenho nativo (Bolha.kt). */
  timer: {
    bg: blue[900],
    border: blue[400],
    text: neutral[0],
  },
};

type Amplo<T> = { [K in keyof T]: T[K] extends string ? string : Amplo<T[K]> };
export type Cores = Amplo<typeof dark>;

const light: Cores = {
  vidro: vidroLight,
  tinta: {
    primary: { default: orange[500], hover: orange[400], pressed: orange[600] },
    secondary: { default: blue[500], hover: blue[600], pressed: blue[700] },
  },
  bg: {
    base: neutral[50],
    raised: vidroLight.base,
    sunken: neutral[100],
    brand: neutral[50],
    'brand-raised': vidroLight.base,
    selected: vidroLight['primario-ativo'],
    inverse: neutral[900],
    scrim: overlay['black-40'],
    /** Véu acima do grão e abaixo do conteúdo sobre gradientes. */
    'gradient-scrim': overlay['white-16'],
    disabled: vidroLight.suave,
    'success-subtle': `${green[300]}80`,
    'warning-subtle': `${orange[300]}80`,
    'error-subtle': `${red[300]}80`,
    'info-subtle': `${blue[200]}80`,
  },
  text: {
    primary: neutral[900],
    secondary: neutral[800],
    tertiary: neutral[700],
    disabled: neutral[400],
    // 2.0.0: no Light, texto nunca em laranja escuro; link e destaque usam a tinta neutra
    accent: neutral[800],
    link: neutral[800],
    'on-primary': neutral[950],
    'on-secondary': neutral[950],
    'on-accent': neutral[950],
    'on-neutral': neutral[0],
    'on-inverse': neutral[0],
    'on-pressed': neutral[950],
  },
  icon: {
    primary: neutral[900],
    secondary: neutral[600],
  },
  action: {
    primary: { default: vidroLight.primario, hover: vidroLight['primario-ativo'], pressed: vidroLight['primario-ativo'] },
    secondary: { default: vidroLight.secundario, hover: vidroLight['secundario-ativo'], pressed: vidroLight['secundario-ativo'] },
    neutral: { default: neutral[900], hover: neutral[800], pressed: neutral[700] },
    disabled: vidroLight.suave,
  },
  border: {
    // translúcida: aparece sobre qualquer ponto do gradiente, claro ou escuro
    subtle: `${neutral[900]}40`,
    default: neutral[600],
    // 2.0.0: contorno de foco e de seleção em tinta neutra, nunca laranja escuro
    focus: neutral[600],
    disabled: neutral[200],
  },
  feedback: {
    error: red[700],
    success: green[700],
    warning: orange[800],
    info: blue[600],
  },
  decor: {
    sage: sage[700],
    accent: orange[500],
  },
  /** Timer flutuante no modo Light (o Bolha.kt nativo precisa acompanhar, ver #57). */
  timer: {
    bg: neutral[0],
    border: neutral[300],
    text: neutral[900],
  },
};

export const coresPorModo: Record<Modo, Cores> = { dark, light };

// ─── 02 Space & Shape (modo Mobile) ─────────────────────────────────────────
/**
 * A escala do Figma, valor por valor. Fica para as telas com ilustração fixa na tela, em que
 * o espaço faz parte da geometria (onboarding, a hero da Home, o check-in da pausa, a roda e o
 * canvas de hobbies, a constelação do Diário, os drops e a barra de navegação).
 */
export const spaceFixo = {
  0: 0,
  2: 2,
  4: 4,
  8: 8,
  12: 12,
  16: 16,
  20: 20,
  24: 24,
  32: 32,
  40: 40,
  48: 48,
  64: 64,
} as const;

/**
 * "Respiro" (pedido do produto: o app deve parecer calmo e folgado): os espaços médios e
 * grandes ganham de 2 a 8 px; os pequenos (até 12) ficam iguais para não afrouxar botões,
 * etiquetas e listas. As chaves seguem as do Figma (space[24] é o "24" do Figma, agora 28).
 */
export const space = {
  ...spaceFixo,
  16: 18,
  20: 24,
  24: 28,
  32: 36,
  40: 44,
  48: 52,
  64: 72,
} as const;

export const inset = {
  xs: space[8],
  sm: space[12],
  md: space[16],
  lg: space[24],
  xl: space[32],
  screen: space[20],
  'control-x': space[16],
  'control-y': space[12],
} as const;

export const gap = {
  tight: space[8],
  default: space[16],
  loose: space[24],
  section: space[40],
} as const;

const radiusBase = { none: 0, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, full: 999 } as const;
export const radius = {
  ...radiusBase,
  control: radiusBase.md,
  card: radiusBase.lg,
  sheet: radiusBase.xl,
  pill: radiusBase.full,
  /** Páginas e campos do Diário. */
  page: 20,
  /** Ícone de app (Personalizar, ícone com a emoção). */
  'app-icon': 14,
} as const;

export const borderWidth = { thin: 1, medium: 1.5, thick: 2 } as const;

export const size = {
  'touch-target': 44,
  'icon-sm': 16,
  'icon-md': 24,
  'icon-lg': 32,
} as const;

// ─── 03 Elevation (modos Dark e Light) ──────────────────────────────────────
const shadowColor: Record<Modo, string> = { dark: '#00000080', light: '#16161624' };
const niveis = {
  1: { y: 2, blur: 6, spread: 0 },
  2: { y: 6, blur: 16, spread: 0 },
  3: { y: 12, blur: 28, spread: -2 },
} as const;

export type Elevacao = Record<1 | 2 | 3, { boxShadow: string }>;

const elevacaoDoModo = (modo: Modo): Elevacao => {
  const s = (n: 1 | 2 | 3) => ({
    boxShadow: `0px ${niveis[n].y}px ${niveis[n].blur}px ${niveis[n].spread}px ${shadowColor[modo]}`,
  });
  return { 1: s(1), 2: s(2), 3: s(3) };
};

export const elevacaoPorModo: Record<Modo, Elevacao> = {
  dark: elevacaoDoModo('dark'),
  light: elevacaoDoModo('light'),
};

// ─── 05 Motion ──────────────────────────────────────────────────────────────
export const duration = { fast: 120, base: 200, slow: 320, enter: 260, emphasis: 500, long: 700 } as const;
/** Tempos do produto (Figma: 05 Motion, produto/*), em ms. */
export const tempo = {
  revelacaoDrop: 1100,
  segurarDrop: 1500,
  compromisso: 3000,
  naoAbri: 10000,
} as const;
/** Mola padrão dos Animated.spring (Figma: easing/spring). */
export const mola = { speed: 14, bounciness: 6 } as const;
/** cubic-bezier(0.2, 0, 0, 1) — use com Easing.bezier(...easing.standard) */
export const easing = { standard: [0.2, 0, 0, 1] as const };
