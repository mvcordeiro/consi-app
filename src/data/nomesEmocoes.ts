/**
 * Nomes das emoções (Ajustes → Personalizar → Nomes das emoções). A pessoa escolhe um estilo de
 * nomes e pode trocar o nome de qualquer emoção; o nome dela vale por cima do estilo.
 * Os estilos são do app (entram na tradução); os nomes escritos pela pessoa ficam como ela escreveu.
 * Fica só neste aparelho, nas preferências.
 */

export type EstiloNomes = 'padrao' | 'leve' | 'direto' | 'poetico';

export const ESTILOS_NOMES: { id: EstiloNomes; nome: string }[] = [
  { id: 'padrao', nome: 'Padrão' },
  { id: 'leve', nome: 'Leve' },
  { id: 'direto', nome: 'Direto' },
  { id: 'poetico', nome: 'Poético' },
];

/** Limite de letras de um nome escrito pela pessoa. */
export const LIMITE_NOME_EMOCAO = 18;

/** Gênero gramatical dos nomes (onboarding e Ajustes → Personalizar). Neutro é o padrão. */
export type Genero = 'masculino' | 'feminino' | 'neutro';

export const GENEROS: { id: Genero; nome: string }[] = [
  { id: 'masculino', nome: 'Ele' },
  { id: 'feminino', nome: 'Ela' },
  { id: 'neutro', nome: 'Prefiro neutro' },
];

export const GENERO_PADRAO: Genero = 'neutro';

/** Aceita o que estiver gravado; o desconhecido vira neutro. */
export const normalizarGenero = (g: unknown): Genero =>
  g === 'masculino' || g === 'feminino' ? g : GENERO_PADRAO;

/** Um nome igual nos gêneros, ou [masculino, feminino]; o neutro usa o masculino. */
type Flexao = string | readonly [string, string];

const I_GENERO: Record<Genero, number> = { masculino: 0, feminino: 1, neutro: 0 };
const flexionar = (f: Flexao, genero: Genero) => (typeof f === 'string' ? f : f[I_GENERO[genero]]);

/**
 * Nomes de cada estilo, por id da emoção. Todos são um estado em primeira pessoa ("Estou me sentindo ___"),
 * nunca "Com X". No neutro, vale a palavra que não muda (Alegre, Triste, De boa), senão a masculina.
 */
export const NOMES_POR_ESTILO: Record<EstiloNomes, Record<string, Flexao>> = {
  padrao: {
    tristeza: 'Triste',
    repulsa: ['Enojado', 'Enojada'],
    ansioso: ['Ansioso', 'Ansiosa'],
    tedio: ['Entediado', 'Entediada'],
    deboa: 'De boa',
    alegria: 'Alegre',
    empolgacao: ['Empolgado', 'Empolgada'],
    arrependido: ['Arrependido', 'Arrependida'],
    nojo: ['Incomodado', 'Incomodada'],
    preocupacao: ['Preocupado', 'Preocupada'],
    desinteresse: ['Desinteressado', 'Desinteressada'],
    tranquilidade: ['Tranquilo', 'Tranquila'],
    orgulho: ['Orgulhoso', 'Orgulhosa'],
    desejo: ['Desejoso', 'Desejosa'],
  },
  leve: {
    tristeza: 'Pra baixo',
    ansioso: ['Agitado', 'Agitada'],
    preocupacao: ['Encucado', 'Encucada'],
    repulsa: ['Enjoado', 'Enjoada'],
    nojo: ['Enojadinho', 'Enojadinha'],
    arrependido: 'Vacilei',
    tedio: 'Sem graça',
    desinteresse: 'Nem aí',
    deboa: ['Tranquilo', 'Tranquila'],
    tranquilidade: ['Calminho', 'Calminha'],
    alegria: 'Contente',
    orgulho: 'Mandei bem',
    empolgacao: ['Animado', 'Animada'],
    desejo: ['Vidrado', 'Vidrada'],
  },
  direto: {
    tristeza: 'Triste',
    ansioso: ['Ansioso', 'Ansiosa'],
    preocupacao: ['Preocupado', 'Preocupada'],
    repulsa: ['Repugnado', 'Repugnada'],
    nojo: ['Enojado', 'Enojada'],
    arrependido: ['Arrependido', 'Arrependida'],
    tedio: ['Entediado', 'Entediada'],
    desinteresse: ['Desinteressado', 'Desinteressada'],
    deboa: ['Satisfeito', 'Satisfeita'],
    tranquilidade: ['Tranquilo', 'Tranquila'],
    alegria: 'Feliz',
    orgulho: ['Orgulhoso', 'Orgulhosa'],
    empolgacao: ['Empolgado', 'Empolgada'],
    desejo: 'Querendo muito',
  },
  poetico: {
    tristeza: ['Nublado', 'Nublada'],
    ansioso: ['Arrepiado', 'Arrepiada'],
    preocupacao: 'Sob nuvem carregada',
    repulsa: 'De estômago virado',
    nojo: 'De nariz torcido',
    arrependido: 'Voltando no tempo',
    tedio: 'No marasmo',
    desinteresse: 'Na névoa',
    deboa: 'Em calmaria',
    tranquilidade: 'Feito água parada',
    alegria: ['Ensolarado', 'Ensolarada'],
    orgulho: 'De peito estufado',
    empolgacao: 'Soltando fogos',
    desejo: ['Deslumbrado', 'Deslumbrada'],
  },
};

/**
 * Até a 1.3 eram 14 emoções soltas; desde a 1.4 (#34) são 7 principais e 7 variações.
 * Check-ins e nomes gravados com os ids antigos são lidos com o id novo: nada se perde.
 * Culpa e Vergonha (variações do primeiro arco da 1.4) passam para Arrependido, a variação de Triste.
 */
export const ID_EMOCAO_ANTIGO: Record<string, string> = {
  medo: 'ansioso',
  raiva: 'repulsa',
  desprezo: 'nojo',
  satisfeito: 'deboa',
  admiracao: 'alegria',
  esperanca: 'alegria',
  fascinacao: 'empolgacao',
  culpa: 'arrependido',
  vergonha: 'arrependido',
  // Entediado não tem variação (é o neutro do meio).
  desinteresse: 'tedio',
};

/** Emoções antigas que só trocaram de id: o nome que a pessoa deu continua valendo. */
const NOME_PASSA_PARA: Record<string, string> = {
  medo: 'ansioso',
  desprezo: 'nojo',
  satisfeito: 'deboa',
  fascinacao: 'empolgacao',
  culpa: 'arrependido',
};

/** O id atual de uma emoção gravada com um id antigo (os atuais passam direto). */
export const idEmocaoAtual = (id: string) => ID_EMOCAO_ANTIGO[id] ?? id;

export type NomesEmocoes = {
  estilo: EstiloNomes;
  /** Nomes escritos pela pessoa, por id da emoção. */
  proprios: Record<string, string>;
};

export const NOMES_PADRAO: NomesEmocoes = { estilo: 'padrao', proprios: {} };

/** Tira espaços sobrando e corta no limite. */
export const limparNome = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, LIMITE_NOME_EMOCAO);

/** Aceita o que estiver gravado, descartando valores desconhecidos. */
export function normalizarNomes(dado: unknown): NomesEmocoes {
  const d = (dado && typeof dado === 'object' ? dado : {}) as Partial<NomesEmocoes>;
  const estilo = ESTILOS_NOMES.some((e) => e.id === d.estilo) ? (d.estilo as EstiloNomes) : 'padrao';
  const proprios: Record<string, string> = {};
  if (d.proprios && typeof d.proprios === 'object') {
    for (const [id, nome] of Object.entries(d.proprios)) {
      const limpo = typeof nome === 'string' ? limparNome(nome) : '';
      if (!limpo) continue;
      // o nome dado a uma emoção antiga passa para a nova quando ela é a mesma, só renomeada
      // (medo → ansioso…); nas que se juntaram a outra (orgulho → alegria), fica de fora
      const atual = NOME_PASSA_PARA[id] ?? id;
      if (atual === id || !(atual in d.proprios)) proprios[atual] = limpo;
    }
  }
  return { estilo, proprios };
}

/** O nome do estilo para a emoção, no gênero (sem os nomes da pessoa). */
export function nomeNoEstilo(estilo: EstiloNomes, id: string, genero: Genero = GENERO_PADRAO) {
  const atual = idEmocaoAtual(id);
  const f = NOMES_POR_ESTILO[estilo][atual] ?? NOMES_POR_ESTILO.padrao[atual];
  return f === undefined ? id : flexionar(f, genero);
}

/** O nome que aparece no app: o escrito pela pessoa (como ela escreveu), senão o do estilo no gênero. */
export function resolverNome(n: NomesEmocoes, id: string, genero: Genero = GENERO_PADRAO) {
  return n.proprios[idEmocaoAtual(id)] ?? nomeNoEstilo(n.estilo, id, genero);
}

/** Os nomes da emoção nos quatro estilos, no gênero, sem repetir (sugestões na folha). */
export function sugestoesDeNome(id: string, genero: Genero = GENERO_PADRAO) {
  return [...new Set(ESTILOS_NOMES.map((e) => nomeNoEstilo(e.id, id, genero)))];
}
