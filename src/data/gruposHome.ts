/**
 * Grupos de apps da Home ("Seus aplicativos"). Cada grupo tem um nome, um ícone, os apps
 * dele (um app fica em um grupo só) e uma regra:
 * - Não interromper: o app abre liberado, sem pausa.
 * - Apenas pausar: antes de abrir, uma pausa de X segundos com uma mensagem; depois a pessoa
 *   escolhe quanto tempo vai passar no app (1–30 min).
 * - Cuidar tempo: abre sem pausa, mas notifica a cada X minutos; ignorar a notificação ou só
 *   reinicia o timer, ou leva para a mesma pausa do "Apenas pausar".
 * Não há mais grupo "Livre": no onboarding, cada caixa vira um grupo com a regra dela
 * ("Me perco no tempo" → Cuidar tempo, "Abro no automático" → Apenas pausar,
 * "Não me incomoda" → Não interromper). Quem tinha o Livre gravado ganha um grupo comum no lugar.
 * Os apps "acompanhados" são os que a pessoa escolheu (no onboarding ou ao montar um grupo);
 * os outros apps do aparelho ficam de fora e nunca são pausados. No APK Android, o vigia
 * nativo aplica as regras (ver vigia.ts).
 */
import { useSyncExternalStore } from 'react';

import type { TomEtiqueta } from '@/components/Etiqueta';
import { IconeNotificacao, IconeRelogio, RostoPositivo16 } from '@/components/home/assets';
import type { NomeIcone } from '@/components/Icone';
import type { IconeSvg } from '@/components/onboarding/assets';

import { APPS_EXEMPLO, appsAgora, carregarApps, comAppsDoAparelho, pacoteDoExemplo } from './apps';
import { gravarEstado, lerEstado } from './banco';
import type { PeriodoFilosofico } from './frases';
import { respostasSalvas, type CaixaDeApp } from './onboarding';
import { registrar } from './piloto';

// ─── Catálogo ───────────────────────────────────────────────────────────────
// Os apps vêm de ./apps (do aparelho no APK Android; de exemplo no navegador).
export { appPorId, type AppInfo } from './apps';

export type Modo = 'nao-interromper' | 'apenas-pausar' | 'cuidar-tempo';

export const MODOS: Record<Modo, { nome: string; descricao: string; tom: TomEtiqueta; icone: IconeSvg }> = {
  'nao-interromper': {
    nome: 'Não interromper',
    descricao: 'Os apps abrem liberados, sem pausa.',
    tom: 'sucesso',
    icone: RostoPositivo16,
  },
  'apenas-pausar': {
    nome: 'Apenas pausar',
    descricao: 'Uma pausa antes de abrir. Depois você escolhe quanto tempo vai passar no app.',
    tom: 'info',
    icone: IconeRelogio,
  },
  'cuidar-tempo': {
    nome: 'Cuidar tempo',
    descricao: 'Abre sem pausa, mas você recebe um lembrete de tempos em tempos.',
    tom: 'aviso',
    icone: IconeNotificacao,
  },
};
export const ORDEM_MODOS: Modo[] = ['nao-interromper', 'apenas-pausar', 'cuidar-tempo'];

/** Segundos de espera da pausa. */
export const PAUSAS = [3, 5, 10, 15, 30];
/** Minutos entre os lembretes do "Cuidar tempo". */
export const INTERVALOS = [1, 3, 5, 10, 15, 20, 30, 45, 60];
/** Limites do intervalo personalizado do "Cuidar tempo", em minutos. */
export const INTERVALO_MINIMO = 1;
export const INTERVALO_MAXIMO = 180;
/** O que a pessoa escolhe depois da pausa (mostrado como prévia no editor). */
export const TEMPOS_NO_APP = [1, 3, 5, 10, 15, 30];

export type AoIgnorar = 'resetar' | 'pausa';

/** Estilos do timer flutuante (desenhados em modules/consi-pausa/.../Bolha.kt). */
export type EstiloTimer = 'pilula' | 'faixa' | 'bolha';
export const ESTILOS_TIMER: { id: EstiloTimer; nome: string }[] = [
  { id: 'pilula', nome: 'Pílula' },
  { id: 'faixa', nome: 'Faixa' },
  { id: 'bolha', nome: 'Bolha' },
];

export const MENSAGENS_PRONTAS = [
  'Você queria mesmo abrir agora?',
  'Respira. O que você veio fazer aqui?',
  'Isso é o que você precisa neste momento?',
  'Que tal checar como você está antes?',
];

/** Ícones que dá para escolher para um grupo. */
export const ICONES_GRUPO: NomeIcone[] = [
  'filtrar-musicas',
  'rolo-filme',
  'hobby-leitura',
  'hobby-escrita',
  'hobby-jogos',
  'hobby-atividade',
  'camera',
  'conversa',
  'rede-mundial',
  'calendario',
  'lampada',
  'gato',
];

export type Grupo = {
  id: string;
  nome: string;
  icone: NomeIcone;
  modo: Modo;
  pausaSegundos: number;
  mensagem: string;
  /** Só no "Cuidar tempo". */
  intervaloMin: number;
  aoIgnorar: AoIgnorar;
  /** Ids dos apps; no "Livre" é calculado (os apps sem grupo). */
  apps: string[];
  /** Escondido da Home pela engrenagem. */
  oculto?: boolean;
  /** Timer flutuante por cima do app (padrão: ligado). Desligado, o tempo fica na notificação. */
  timerFlutuante?: boolean;
  /** Estilo do timer flutuante (padrão: pílula, a do Figma). */
  estiloTimer?: EstiloTimer;
  /** No lugar da `mensagem`, uma frase filosófica sorteada a cada pausa (ver frases.ts). */
  mensagemFilosofica?: boolean;
  /** Com as frases filosóficas: de que período elas vêm (sem valor: de todos). */
  periodoFilosofico?: PeriodoFilosofico | null;
};

/** Pausa personalizada: no mínimo 3 s (o menor dos prontos), no máximo 5 min. */
export const PAUSA_MINIMA = 3;
export const PAUSA_MAXIMA = 300;

/** Ícones para escolher no grupo, por assunto (abas da folha "Ícone do grupo"). */
export const CATEGORIAS_ICONES: { nome: string; icones: NomeIcone[] }[] = [
  {
    nome: 'Lazer',
    icones: [
      'hobby-jogos', 'hobby-atividade', 'xadrez', 'rpg', 'pacman', 'dado-peao', 'quebra-cabeca', 'naipes', 'cubo',
      'balao-festa', 'cartola', 'palhaco', 'teatro', 'piscina', 'pedestre', 'bagagem', 'aviao-papel', 'mapa',
      'binoculos', 'gesto-comemoracao',
    ],
  },
  {
    nome: 'Música e vídeo',
    icones: [
      'filtrar-musicas', 'toca-discos', 'contrabaixo', 'microfone', 'karaoke', 'discoteca', 'dj', 'podcast',
      'audiolivro', 'rolo-filme', 'claquete', 'tv-retro', 'camera', 'camera-instantanea',
    ],
  },
  {
    nome: 'Leitura e escrita',
    icones: [
      'hobby-leitura', 'livro-marcador', 'caderno', 'hobby-escrita', 'pena-escrita', 'maquina-escrever',
      'texto-quadrado', 'tamanho-fonte', 'aspas', 'traducao', 'lingua-sinais',
    ],
  },
  {
    nome: 'Trabalho e estudo',
    icones: [
      'calendario', 'lista-tarefas', 'lista-numerada', 'lista-marcadores', 'programacao', 'teclado', 'arduino',
      'mesa-digitalizadora', 'rede-mundial', 'conversa', 'cronometro', 'relogio', 'lampada', 'martelo',
      'engrenagem', 'cadeado',
    ],
  },
  {
    nome: 'Arte',
    icones: ['pincel', 'pena-desenho', 'caneta-vetor', 'spray', 'tesoura', 'blocos', 'inserir-imagem'],
  },
  {
    nome: 'Bem-estar',
    icones: [
      'rosto-positivo', 'rosto-abencoado', 'rosto-gargalhando', 'rosto-olhos-brilhantes', 'rosto-mal-humorado',
      'rosto-chorando-arco-iris', 'beijo-coracao', 'mao-doacao', 'muda-planta', 'gato', 'olho', 'bateria', 'repetir',
    ],
  },
];

/** Id do antigo grupo "Livre" (só para migrar dados gravados; o grupo não existe mais). */
export const ID_LIVRE = 'livre';

/** Valores de um grupo novo. */
export const grupoNovo = (): Grupo => ({
  id: `g${Date.now().toString(36)}`,
  nome: '',
  icone: 'lampada',
  modo: 'nao-interromper',
  pausaSegundos: 5,
  mensagem: MENSAGENS_PRONTAS[0],
  intervaloMin: 15,
  aoIgnorar: 'resetar',
  apps: [],
});

/** O grupo de cada caixa do onboarding (ids fixos, para não duplicar se a pessoa refizer). */
const DA_CAIXA: Record<CaixaDeApp, { id: string; modo: Modo; icone: NomeIcone }> = {
  'me-perco': { id: 'g-cuidar-tempo', modo: 'cuidar-tempo', icone: 'relogio' },
  automatico: { id: 'g-apenas-pausar', modo: 'apenas-pausar', icone: 'repetir' },
  'nao-incomoda': { id: 'g-nao-interromper', modo: 'nao-interromper', icone: 'rosto-positivo' },
};

const grupoDoModo = (id: string, modo: Modo, icone: NomeIcone): Grupo => ({
  ...grupoNovo(),
  id,
  nome: MODOS[modo].nome,
  icone,
  modo,
});

/** Começa vazio: os grupos vêm do onboarding ou são criados pela pessoa. */
const iniciais: Grupo[] = [];
/** Ids dos grupos de exemplo que as versões antigas gravavam (grupos novos usam `g…`). */
const IDS_EXEMPLO = new Set(['musica', 'leitura', 'cinema']);

// ─── Armazenamento (um store simples, compartilhado entre a Home e as telas de grupo) ──
const CHAVE = 'consi:home:grupos:v2';
const CHAVE_ACOMPANHADOS = 'consi:home:apps-acompanhados:v1';
let estado: Grupo[] = iniciais;
/** Ids dos apps acompanhados. No navegador, os de exemplo; no Android, os escolhidos pela pessoa. */
let acompanhados: string[] = comAppsDoAparelho ? [] : APPS_EXEMPLO.map((a) => a.id);
let carregado = false;
const ouvintes = new Set<() => void>();

function avisar() {
  ouvintes.forEach((f) => f());
}

function carregar() {
  if (carregado) return;
  carregado = true;
  Promise.all([lerEstado(CHAVE), lerEstado(CHAVE_ACOMPANHADOS), respostasSalvas(), carregarApps()])
    .then(([bruto, brutoAcompanhados, respostas]) => {
      if (brutoAcompanhados) acompanhados = JSON.parse(brutoAcompanhados) as string[];
      else if (comAppsDoAparelho) acompanhados = Object.keys(respostas.apps);
      if (bruto) {
        const lido = (JSON.parse(bruto) as Grupo[]).filter((g) => !IDS_EXEMPLO.has(g.id));
        estado = semLivre(lido);
        if (lido.some((g) => g.id === ID_LIVRE)) gravarEstado(CHAVE, JSON.stringify(estado)).catch(() => {});
      } else if (comAppsDoAparelho && Object.keys(respostas.apps).length) {
        estado = gruposDaClassificacao([], respostas.apps);
      }
      if (comAppsDoAparelho) migrarExemplos();
      estado = [...estado];
      avisar();
    })
    .catch(() => {});
}

/**
 * Versões antigas do APK gravavam os apps de exemplo ("instagram"…). Com a lista real, eles
 * viram o pacote instalado (com.instagram.android) ou saem, se o app não estiver no celular.
 */
function migrarExemplos() {
  const instalados = new Set(appsAgora().map((a) => a.id));
  if (!instalados.size) return;
  const exemplos = new Set(APPS_EXEMPLO.map((a) => a.id));
  const temExemplo = (ids: string[]) => ids.some((id) => exemplos.has(id));
  if (!estado.some((g) => temExemplo(g.apps)) && !temExemplo(acompanhados)) return;
  const trocar = (ids: string[]) => [
    ...new Set(ids.map((id) => (exemplos.has(id) ? pacoteDoExemplo(id, instalados) : id)).filter((id) => !exemplos.has(id))),
  ];
  estado = estado.map((g) => ({ ...g, apps: trocar(g.apps) }));
  gravarEstado(CHAVE, JSON.stringify(estado)).catch(() => {});
  gravarAcompanhados(trocar(acompanhados));
}

/**
 * Migração (2.1): o "Livre" gravado vira um grupo comum com a mesma regra, levando os apps
 * acompanhados que estavam fora dos grupos. Sem apps, ele só some.
 */
function semLivre(lido: Grupo[]): Grupo[] {
  const antigo = lido.find((g) => g.id === ID_LIVRE);
  const outros = lido.filter((g) => g.id !== ID_LIVRE);
  if (!antigo) return outros;
  const usados = new Set(outros.flatMap((g) => g.apps));
  const soltos = acompanhados.filter((id) => !usados.has(id));
  if (!soltos.length) return outros;
  const nome = antigo.nome && antigo.nome !== 'Livre' ? antigo.nome : MODOS[antigo.modo].nome;
  return [{ ...antigo, id: `g${Date.now().toString(36)}`, nome, apps: soltos }, ...outros];
}

/** Monta (ou completa) os grupos a partir das caixas do onboarding. */
function gruposDaClassificacao(lista: Grupo[], classificacao: Record<string, CaixaDeApp>): Grupo[] {
  let novo = [...lista];
  for (const caixa of Object.keys(DA_CAIXA) as CaixaDeApp[]) {
    const apps = Object.entries(classificacao).filter(([, c]) => c === caixa).map(([id]) => id);
    if (!apps.length) continue;
    const { id, modo, icone } = DA_CAIXA[caixa];
    // um app fica em um grupo só
    novo = novo.map((g) => ({ ...g, apps: g.apps.filter((a) => !apps.includes(a)) }));
    const existente = novo.find((g) => g.id === id);
    novo = existente
      ? novo.map((g) => (g.id === id ? { ...g, apps: [...new Set([...g.apps, ...apps])] } : g))
      : [...novo, { ...grupoDoModo(id, modo, icone), apps }];
  }
  return novo;
}

function gravar(novo: Grupo[]) {
  // Um app posto num grupo passa a ser acompanhado.
  const novos = novo.flatMap((g) => g.apps).filter((id) => !acompanhados.includes(id));
  if (novos.length) gravarAcompanhados([...acompanhados, ...novos]);
  estado = novo;
  avisar();
  gravarEstado(CHAVE, JSON.stringify(novo)).catch(() => {});
}

function gravarAcompanhados(ids: string[]) {
  acompanhados = ids;
  gravarEstado(CHAVE_ACOMPANHADOS, JSON.stringify(ids)).catch(() => {});
}

/**
 * Fim do "Quais apps mais te incomodam?": cada app vai para o grupo da caixa em que foi solto
 * (Cuidar tempo, Apenas pausar ou Não interromper) e passa a ser acompanhado.
 */
export function gruposDoOnboarding(classificacao: Record<string, CaixaDeApp>) {
  carregar();
  gravar(gruposDaClassificacao(estado, classificacao));
}

/** Os ids dos apps acompanhados (em algum grupo). */
export const appsAcompanhados = () => acompanhados;

function assinar(f: () => void) {
  carregar();
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}

function retrato() {
  return estado;
}

export function useGrupos() {
  return useSyncExternalStore(assinar, retrato, retrato);
}

export const grupoPorId = (id?: string) => retrato().find((g) => g.id === id);

/** Em que grupo (fora o Livre) o app está. */
export const grupoDoApp = (appId: string, ignorar?: string) =>
  retrato().find((g) => g.id !== ID_LIVRE && g.id !== ignorar && g.apps.includes(appId));

/**
 * Salva (cria ou atualiza) um grupo. Os apps escolhidos saem dos outros grupos:
 * um app fica em um grupo só. No "Livre", os apps não são gravados (são calculados).
 */
export function salvarGrupo(g: Grupo) {
  const apps = g.id === ID_LIVRE ? [] : g.apps;
  const outros = estado
    .filter((x) => x.id !== g.id)
    .map((x) => ({ ...x, apps: x.apps.filter((a) => !apps.includes(a)) }));
  const existe = estado.some((x) => x.id === g.id);
  registrar('grupo_salvo', { novo: !existe });
  const salvo = { ...g, apps };
  gravar(existe ? estado.map((x) => (x.id === g.id ? salvo : outros.find((o) => o.id === x.id)!)) : [...outros, salvo]);
}

/** Desfaz o agrupamento: o grupo some e os apps dele deixam de ser acompanhados (sem pausa). */
export function apagarGrupo(id: string) {
  const saem = estado.find((g) => g.id === id)?.apps ?? [];
  if (saem.length) gravarAcompanhados(acompanhados.filter((a) => !saem.includes(a)));
  gravar(estado.filter((g) => g.id !== id));
}

/** Engrenagem da seção: quais grupos aparecem na Home. */
export function definirOcultos(ids: string[]) {
  gravar(estado.map((g) => ({ ...g, oculto: ids.includes(g.id) })));
}

/** O rótulo da etiqueta do card: a regra do grupo. */
export function limiteDoGrupo(g: Grupo) {
  const m = MODOS[g.modo];
  return { rotulo: m.nome, icone: m.icone, tom: m.tom };
}

// ─── Layout da grade ────────────────────────────────────────────────────────
/** Uma linha da grade: um card inteiro (1fr) ou dois meios (0.5fr cada). */
export type LinhaGrade = { tipo: 'inteiro'; grupo: Grupo } | { tipo: 'metades'; grupos: [Grupo, Grupo] };

/**
 * Distribui os grupos em linhas:
 * - 1 ou 2 grupos: uma coluna só, cada grupo numa linha inteira (1fr);
 * - número par (4, 6…): pares de meios (0.5fr);
 * - número ímpar (3, 5…): o primeiro ocupa a primeira linha inteira e o resto vai em pares.
 */
export function linhasDaGrade(grupos: Grupo[]): LinhaGrade[] {
  if (grupos.length <= 2) return grupos.map((grupo) => ({ tipo: 'inteiro', grupo }));
  const linhas: LinhaGrade[] = [];
  let resto = grupos;
  if (grupos.length % 2 === 1) {
    linhas.push({ tipo: 'inteiro', grupo: grupos[0] });
    resto = grupos.slice(1);
  }
  for (let i = 0; i < resto.length; i += 2) linhas.push({ tipo: 'metades', grupos: [resto[i], resto[i + 1]] });
  return linhas;
}
