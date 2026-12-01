import type { TextStyle } from 'react-native';

/**
 * 04 Typography — espelho da coleção de tipografia do Figma (modo Mobile).
 *
 * No Figma a família é a TMT Limkin (variável, eixos wght e SRFF). No app usamos
 * quatro versões estáticas geradas dela (ver assets/fonts/LEIA-ME.txt).
 *
 * Motivo: com a fonte variável, o celular media o texto com o estilo padrão
 * e desenhava com outro — letras cortadas e espaços sobrando.
 */
export const arquivosDeFonte = {
  'ConsiSerif-Light': require('../../assets/fonts/ConsiSerif-Light.ttf'),
  'ConsiFlare-Book': require('../../assets/fonts/ConsiFlare-Book.ttf'),
  'ConsiSans-Light': require('../../assets/fonts/ConsiSans-Light.ttf'),
  'ConsiSans-Medium': require('../../assets/fonts/ConsiSans-Medium.ttf'),
};

/** font/style/* — estilos nomeados do Design System e o arquivo de cada um. */
export const fontStyle = {
  'Light Serif': 'ConsiSerif-Light',
  'Book Flare': 'ConsiFlare-Book',
  'Light Sans': 'ConsiSans-Light',
  'Medium Sans': 'ConsiSans-Medium',
} as const satisfies Record<string, keyof typeof arquivosDeFonte>;

/** font/family/* e font/style/* (variáveis). */
export const font = {
  family: { display: 'TMT Limkin', body: 'TMT Limkin' },
  style: { display: 'Light Serif', 'display-secondary': 'Book Flare', body: 'Light Sans', label: 'Medium Sans' },
} as const;

export const fontSize = {
  'title-xl': 38,
  'title-lg': 30,
  'title-md': 22,
  'title-sm': 18,
  'body-lg': 18,
  'body-md': 16,
  'body-sm': 14,
  caption: 12,
} as const;

export const lineHeight = {
  'title-xl': 46,
  'title-lg': 38,
  'title-md': 28,
  'title-sm': 24,
  'body-lg': 27,
  'body-md': 25,
  'body-sm': 20,
  caption: 18,
} as const;

export const tracking = { title: 0, body: 0, caption: 0 } as const;

/** Converte um estilo nomeado ("Light Sans") em estilo de texto do React Native. */
export function estiloDaFonte(estilo: keyof typeof fontStyle): TextStyle {
  // o peso já está no arquivo; "normal" evita negrito sintético por cima
  return { fontFamily: fontStyle[estilo], fontWeight: 'normal' };
}

const display = estiloDaFonte(font.style.display);
const displaySecundario = estiloDaFonte(font.style['display-secondary']);
const body = estiloDaFonte(font.style.body);
const rotulo = estiloDaFonte(font.style.label);

const papel = (
  base: TextStyle,
  chave: keyof typeof fontSize,
  letterSpacing: number,
): TextStyle => ({
  ...base,
  fontSize: fontSize[chave],
  lineHeight: lineHeight[chave],
  letterSpacing,
});

/**
 * Estilos de texto do Figma. A chave é o nome do estilo no Figma.
 * Ex.: "Títulos/Grande" → tipografia['Títulos/Grande']
 */
export const tipografia = {
  'Títulos/Destaque': papel(display, 'title-xl', tracking.title),
  'Títulos/Grande': papel(display, 'title-lg', tracking.title),
  'Títulos/Médio': papel(displaySecundario, 'title-md', tracking.title),
  'Títulos/Pequeno': papel(displaySecundario, 'title-sm', tracking.title),
  'Texto/Grande': papel(body, 'body-lg', tracking.body),
  'Texto/Médio': papel(body, 'body-md', tracking.body),
  'Texto/Pequeno': papel(rotulo, 'body-sm', tracking.body),
  'Texto/Botões e rótulos': papel(rotulo, 'body-sm', tracking.body),
  'Legenda/Pequena': papel(rotulo, 'caption', tracking.caption),
} satisfies Record<string, TextStyle>;

export type EstiloDeTexto = keyof typeof tipografia;
