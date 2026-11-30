/**
 * Emoções do Consi (#34): 7 principais num arco, da mais difícil à mais leve, e uma variação
 * de cada, que aparece ao segurar a principal.
 *
 * Nomenclatura escolhida: a proposta "Direta" do #34 (Triste → Vergonha, Repulsa → Nojo,
 * Arrependido → Culpa, Tédio → Desinteresse, De boa → Tranquilidade, Alegria → Empolgação,
 * Ansioso → Preocupação). É a que soa mais natural em PT-BR, cabe nos balões e é ampla o
 * bastante para várias situações; a "Descritiva" é formal demais e a "Cotidiana" é vaga
 * ("Bem", "Peso"). Os outros jeitos de falar ficam nos estilos de Ajustes (nomesEmocoes.ts).
 *
 * Ordem: o #34 põe Ansioso na ponta positiva, mas ansiedade não é uma emoção agradável;
 * Ansioso fica logo depois de Triste, entre as difíceis.
 *
 * Ids antigos (medo, raiva, satisfeito…) são lidos como os novos: ver ID_EMOCAO_ANTIGO.
 * A emoção escolhida fica salva no aparelho e vale só para o dia.
 */

import Admiracao from '../../assets/home/emocoes/emocao-admiracao.svg';
import Alegria from '../../assets/home/emocoes/emocao-alegria.svg';
import Desejo from '../../assets/home/emocoes/emocao-desejo.svg';
import Desprezo from '../../assets/home/emocoes/emocao-desprezo.svg';
import Esperanca from '../../assets/home/emocoes/emocao-esperanca.svg';
import Fascinacao from '../../assets/home/emocoes/emocao-fascinacao.svg';
import Medo from '../../assets/home/emocoes/emocao-medo.svg';
import Orgulho from '../../assets/home/emocoes/emocao-orgulho.svg';
import Raiva from '../../assets/home/emocoes/emocao-raiva.svg';
import Repulsa from '../../assets/home/emocoes/emocao-repulsa.svg';
import Satisfeito from '../../assets/home/emocoes/emocao-satisfeito.svg';
import Tedio from '../../assets/home/emocoes/emocao-tedio.svg';
import Tristeza from '../../assets/home/emocoes/emocao-tristeza.svg';
import Vazio from '../../assets/home/emocoes/emocao-vazio.svg';
import Vergonha from '../../assets/home/emocoes/emocao-vergonha.svg';
import AdmiracaoTextura from '../../assets/home/emocoes/emocao-admiracao-textura.svg';
import AlegriaTextura from '../../assets/home/emocoes/emocao-alegria-textura.svg';
import DesejoTextura from '../../assets/home/emocoes/emocao-desejo-textura.svg';
import DesprezoTextura from '../../assets/home/emocoes/emocao-desprezo-textura.svg';
import EsperancaTextura from '../../assets/home/emocoes/emocao-esperanca-textura.svg';
import FascinacaoTextura from '../../assets/home/emocoes/emocao-fascinacao-textura.svg';
import MedoTextura from '../../assets/home/emocoes/emocao-medo-textura.svg';
import OrgulhoTextura from '../../assets/home/emocoes/emocao-orgulho-textura.svg';
import RaivaTextura from '../../assets/home/emocoes/emocao-raiva-textura.svg';
import RepulsaTextura from '../../assets/home/emocoes/emocao-repulsa-textura.svg';
import SatisfeitoTextura from '../../assets/home/emocoes/emocao-satisfeito-textura.svg';
import TedioTextura from '../../assets/home/emocoes/emocao-tedio-textura.svg';
import TristezaTextura from '../../assets/home/emocoes/emocao-tristeza-textura.svg';
import VergonhaTextura from '../../assets/home/emocoes/emocao-vergonha-textura.svg';
import type { IconeSvg } from '@/components/onboarding/assets';
import {
  adicionarMomento,
  apagarMomento,
  atualizarMomento,
  carregarMomentos,
  MARCADOR_PAUSA,
  restaurarMomento,
  type Momento,
  type OrigemMomento,
} from './momentos';
import { idEmocaoAtual, resolverNome } from './nomesEmocoes';
import { preferenciasAtuais, usePreferencias } from './preferencias';

export { ID_EMOCAO_ANTIGO, idEmocaoAtual } from './nomesEmocoes';

export type Emocao = {
  id: string;
  /** O nome que aparece no app: o escolhido em Ajustes → Nomes das emoções, ou o original. */
  readonly nome: string;
  /** Nome original (o do #34). */
  nomeOriginal: string;
  /** Contorno e rosto (por cima). */
  Svg: IconeSvg;
  /** Textura do fundo, recortada no círculo abaixo (no lugar da máscara do Figma). */
  Textura: IconeSvg;
  /** Círculo da máscara "Fundo" do Figma, no SVG de 90 px. */
  circulo: { cx: number; cy: number };
  /** Nas principais: o id da variação que aparece ao segurar. */
  variacao?: string;
  /** Nas variações: o id da emoção principal. */
  principal?: string;
};

type Base = Omit<Emocao, 'nome' | 'nomeOriginal'> & { nome: string };
const C = { cx: 43.4922, cy: 44.8477 };
const C2 = { cx: 43.4922, cy: 44.8481 };

/** As 7 principais, na ordem do arco (da esquerda para a direita). */
const PRINCIPAIS: Base[] = [
  { id: 'tristeza', nome: 'Triste', Svg: Tristeza, Textura: TristezaTextura, circulo: C, variacao: 'vergonha' },
  // PROVISÓRIO: usa a arte de Medo; falta o SVG e a textura de Ansioso
  { id: 'ansioso', nome: 'Ansioso', Svg: Medo, Textura: MedoTextura, circulo: C2, variacao: 'preocupacao' },
  { id: 'repulsa', nome: 'Repulsa', Svg: Repulsa, Textura: RepulsaTextura, circulo: C, variacao: 'nojo' },
  // PROVISÓRIO: usa a arte de Raiva; falta o SVG e a textura de Arrependido
  { id: 'arrependido', nome: 'Arrependido', Svg: Raiva, Textura: RaivaTextura, circulo: C, variacao: 'culpa' },
  { id: 'tedio', nome: 'Tédio', Svg: Tedio, Textura: TedioTextura, circulo: C2, variacao: 'desinteresse' },
  // PROVISÓRIO: usa a arte de Satisfeito; falta o SVG e a textura de De boa
  { id: 'deboa', nome: 'De boa', Svg: Satisfeito, Textura: SatisfeitoTextura, circulo: C, variacao: 'tranquilidade' },
  { id: 'alegria', nome: 'Alegria', Svg: Alegria, Textura: AlegriaTextura, circulo: { cx: 44, cy: 44.8477 }, variacao: 'empolgacao' },
];

/** As 7 variações, na mesma ordem das principais. */
const VARIACOES: Base[] = [
  { id: 'vergonha', nome: 'Vergonha', Svg: Vergonha, Textura: VergonhaTextura, circulo: C, principal: 'tristeza' },
  // PROVISÓRIO: usa a arte de Admiração; falta o SVG e a textura de Preocupação
  { id: 'preocupacao', nome: 'Preocupação', Svg: Admiracao, Textura: AdmiracaoTextura, circulo: C, principal: 'ansioso' },
  // PROVISÓRIO: usa a arte de Desprezo; falta o SVG e a textura de Nojo
  { id: 'nojo', nome: 'Nojo', Svg: Desprezo, Textura: DesprezoTextura, circulo: { cx: 43.8896, cy: 44.8481 }, principal: 'repulsa' },
  // PROVISÓRIO: usa a arte de Desejo; falta o SVG e a textura de Culpa
  { id: 'culpa', nome: 'Culpa', Svg: Desejo, Textura: DesejoTextura, circulo: { cx: 43.4932, cy: 44.8477 }, principal: 'arrependido' },
  // PROVISÓRIO: usa a arte de Orgulho; falta o SVG e a textura de Desinteresse
  { id: 'desinteresse', nome: 'Desinteresse', Svg: Orgulho, Textura: OrgulhoTextura, circulo: C2, principal: 'tedio' },
  // PROVISÓRIO: usa a arte de Esperança; falta o SVG e a textura de Tranquilidade
  { id: 'tranquilidade', nome: 'Tranquilidade', Svg: Esperanca, Textura: EsperancaTextura, circulo: C2, principal: 'deboa' },
  // PROVISÓRIO: usa a arte de Fascinação; falta o SVG e a textura de Empolgação
  { id: 'empolgacao', nome: 'Empolgação', Svg: Fascinacao, Textura: FascinacaoTextura, circulo: C, principal: 'alegria' },
];

const comNome = ({ nome, ...e }: Base): Emocao => ({
  ...e,
  nomeOriginal: nome,
  get nome() {
    return resolverNome(preferenciasAtuais().nomesEmocoes, e.id, nome);
  },
});

/** As 7 emoções principais, na ordem do arco. */
export const principais: Emocao[] = PRINCIPAIS.map(comNome);
/** As 7 variações, na ordem das principais. */
export const variacoes: Emocao[] = VARIACOES.map(comNome);
/** Todas as 14: as principais e depois as variações (listas, filtros e personalização). */
export const emocoes: Emocao[] = [...principais, ...variacoes];

/** Agradáveis e difíceis (Sua semana e Reflexões); Tédio e Desinteresse ficam no meio. */
export const AGRADAVEIS = new Set(['deboa', 'tranquilidade', 'alegria', 'empolgacao']);
export const DIFICEIS = new Set(['tristeza', 'vergonha', 'ansioso', 'preocupacao', 'repulsa', 'nojo', 'arrependido', 'culpa']);

/**
 * PROVISÓRIO: o widget e o ícone do app (módulo nativo consi-widgets) só têm a arte das emoções
 * antigas. As novas vão para o nativo com o id da arte que usam aqui; falta a arte nativa delas.
 */
const ARTE_NATIVA: Record<string, string> = {
  ansioso: 'medo',
  arrependido: 'raiva',
  deboa: 'satisfeito',
  preocupacao: 'admiracao',
  nojo: 'desprezo',
  culpa: 'desejo',
  desinteresse: 'orgulho',
  tranquilidade: 'esperanca',
  empolgacao: 'fascinacao',
};
/** O id que o módulo nativo conhece para a emoção. */
export const idNativo = (id: string) => ARTE_NATIVA[id] ?? id;

/**
 * Assina os nomes das emoções: quem mostra `emocao.nome` chama este hook para se redesenhar
 * quando a pessoa troca um nome em Ajustes.
 */
export function useNomesEmocoes() {
  return usePreferencias().nomesEmocoes;
}

/** Balão "?" do estado inicial. */
export const BalaoVazio = Vazio;

export function emocaoPorId(id?: string | null) {
  if (!id) return undefined;
  const atual = idEmocaoAtual(id);
  return emocoes.find((e) => e.id === atual);
}

// ─── Registro (check-ins) ───────────────────────────────────────────────────
// Os check-ins são momentos do Diário (data/momentos.ts): uma lista só, guardada no aparelho.

export type RegistroEmocao = Momento;

export const mesmoDia = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** Quantos dias de check-ins aparecem em "Sua semana". */
export const DIAS_GUARDADOS = 7;

/** Meia-noite de `dias` dias atrás (0 = hoje). */
export function inicioDoDia(dias = 0, agora = new Date()) {
  const d = new Date(agora);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - dias);
  return d;
}

const daSemana = (l: Momento[]) => {
  const limite = inicioDoDia(DIAS_GUARDADOS - 1).getTime();
  return l.filter((r) => r.em >= limite);
};

/**
 * Registra a emoção (o check-in) como um momento e devolve as de hoje, da mais recente
 * para a mais antiga. Da pausa, o momento ganha o marcador "Depois de uma pausa".
 */
export async function salvarEmocao(id: string, origem: OrigemMomento = 'home'): Promise<RegistroEmocao[]> {
  await adicionarMomento({ id, origem, marcadores: origem === 'pausa' ? [MARCADOR_PAUSA] : undefined });
  return emocoesDeHoje();
}

/** Os check-ins da última semana, do mais recente para o mais antigo. */
export async function emocoesDaSemana(): Promise<RegistroEmocao[]> {
  return daSemana(await carregarMomentos());
}

/** Apaga o check-in feito no instante `em`. */
export const apagarCheckin = async (em: number) => daSemana(await apagarMomento(em));

/** Devolve um check-in apagado (o "Desfazer"). */
export const restaurarCheckin = async (r: RegistroEmocao) => daSemana(await restaurarMomento(r));

/** Troca a emoção do check-in feito no instante `em` (o horário continua o mesmo). */
export const editarCheckin = async (em: number, id: string) => daSemana(await atualizarMomento(em, { id }));

/** "14:05" */
export function horaMinuto(em: number) {
  const d = new Date(em);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** As emoções registradas hoje, da mais recente para a mais antiga (as de ontem não contam mais). */
export async function emocoesDeHoje(): Promise<RegistroEmocao[]> {
  const agora = new Date();
  return (await carregarMomentos()).filter((r) => mesmoDia(new Date(r.em), agora));
}

/** "agora" no primeiro minuto, "há X min" até 1 h e depois "às HH:MM". */
export function quandoFoi(em: number, agora = Date.now()) {
  const minutos = Math.floor((agora - em) / 60000);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return `há ${minutos} min`;
  return `às ${horaMinuto(em)}`;
}
