/**
 * Textos da Comunidade (sugestões, novidades e moderação): rótulos dos enums do banco e a
 * mensagem certa para cada erro da nuvem. Um lugar só para o mesmo nome aparecer igual em toda tela.
 */
import { ehErroNuvem } from '@/data/nuvem/cliente';
import type { CategoriaSugestao, Moderacao, StatusSugestao, TipoItemVersao } from '@/data/nuvem/tipos';
import type { Idioma } from '@/i18n';
import { formatos } from '@/i18n/formatos';
import { traduzir } from '@/i18n/mensagens';

import type { TomEtiqueta } from '../Etiqueta';

export const NOME_STATUS: Record<StatusSugestao, string> = {
  aberta: 'Aberta',
  em_analise: 'Em análise',
  planejada: 'Planejada',
  em_andamento: 'Em andamento',
  lancada: 'Lançada',
  recusada: 'Recusada',
};

export const TOM_STATUS: Record<StatusSugestao, TomEtiqueta> = {
  aberta: 'neutro',
  em_analise: 'info',
  planejada: 'info',
  em_andamento: 'aviso',
  lancada: 'sucesso',
  recusada: 'erro',
};

export const NOME_CATEGORIA: Record<CategoriaSugestao, string> = {
  pausa: 'Pausa',
  diario: 'Diário',
  hobbies: 'Hobbies',
  home: 'Início',
  outro: 'Outro',
};

/** Como a moderação aparece para quem enviou e para o admin. */
export const NOME_MODERACAO: Record<Moderacao, string> = {
  pendente: 'Aguardando revisão',
  publicada: 'Publicada',
  rejeitada: 'Não publicada',
  escondida: 'Escondida',
};

export const NOME_ITEM: Record<TipoItemVersao, string> = {
  novo: 'Novo',
  melhoria: 'Melhorias',
  correcao: 'Correções',
};
export const ROTULOS_COMUNIDADE = {
  'pt-BR': { status: NOME_STATUS, categoria: NOME_CATEGORIA, moderacao: NOME_MODERACAO, item: NOME_ITEM },
  en: {
    status: { aberta: 'Open', em_analise: 'Under review', planejada: 'Planned', em_andamento: 'In progress', lancada: 'Released', recusada: 'Declined' },
    categoria: { pausa: 'Break', diario: 'Journal', hobbies: 'Hobbies', home: 'Home', outro: 'Other' },
    moderacao: { pendente: 'Awaiting review', publicada: 'Published', rejeitada: 'Not published', escondida: 'Hidden' },
    item: { novo: 'New', melhoria: 'Improvements', correcao: 'Fixes' },
  },
  es: {
    status: { aberta: 'Abierta', em_analise: 'En revisión', planejada: 'Planificada', em_andamento: 'En curso', lancada: 'Publicada', recusada: 'Rechazada' },
    categoria: { pausa: 'Pausa', diario: 'Diario', hobbies: 'Pasatiempos', home: 'Inicio', outro: 'Otro' },
    moderacao: { pendente: 'Pendiente de revisión', publicada: 'Publicada', rejeitada: 'No publicada', escondida: 'Oculta' },
    item: { novo: 'Nuevo', melhoria: 'Mejoras', correcao: 'Correcciones' },
  },
} satisfies Record<Idioma, { status: Record<StatusSugestao, string>; categoria: Record<CategoriaSugestao, string>; moderacao: Record<Moderacao, string>; item: Record<TipoItemVersao, string> }>;

/** Frase para mostrar a quem usa, a partir de qualquer erro vindo de src/data/nuvem. */
export function mensagemErro(erro: unknown, idioma: Idioma = 'pt-BR'): string {
  if (ehErroNuvem(erro, 'offline')) return traduzir(idioma, 'comunidade.erroOffline');
  if (ehErroNuvem(erro, 'limite-diario')) return traduzir(idioma, 'comunidade.erroLimite');
  if (ehErroNuvem(erro, 'nao-configurada')) return traduzir(idioma, 'comunidade.erroIndisponivel');
  if (ehErroNuvem(erro, 'sem-permissao')) return idioma === 'pt-BR' && erro.message ? erro.message : traduzir(idioma, 'comunidade.erroPermissao');
  return traduzir(idioma, 'comunidade.erroGenerico');
}

/** "há 3 dias", "hoje", "21 de nov." — datas curtas e humanas nas listas. */
export function quando(iso: string, idioma: Idioma = 'pt-BR'): string {
  const d = new Date(iso);
  const dias = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (dias <= 0) return traduzir(idioma, 'comunidade.hoje');
  if (dias === 1) return traduzir(idioma, 'comunidade.ontem');
  if (dias < 7) return traduzir(idioma, 'comunidade.haDias', { n: dias });
  return d.toLocaleDateString(idioma, { day: 'numeric', month: 'short' });
}

/** "21 de novembro de 2026" a partir de AAAA-MM-DD (sem fuso: é uma data, não um instante). */
export function dataLonga(aaaaMmDd: string, idioma: Idioma = 'pt-BR'): string {
  const [a, m, d] = aaaaMmDd.split('-').map(Number);
  const data = new Date(a, m - 1, d);
  return Number.isNaN(data.getTime()) ? aaaaMmDd : formatos[idioma].diaLongo.format(data);
}
