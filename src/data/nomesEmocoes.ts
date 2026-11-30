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

/** Nomes de cada estilo, por id da emoção. O "Padrão" é o nome da própria emoção (data/emocoes.ts). */
export const NOMES_POR_ESTILO: Record<Exclude<EstiloNomes, 'padrao'>, Record<string, string>> = {
  leve: {
    tristeza: 'Pra baixo',
    ansioso: 'Agitado',
    preocupacao: 'Encucado',
    repulsa: 'Eca',
    nojo: 'Enjoado',
    arrependido: 'Vacilei',
    tedio: 'Sem graça',
    desinteresse: 'Tanto faz',
    deboa: 'Tranquilo',
    tranquilidade: 'Calminho',
    alegria: 'Contente',
    orgulho: 'Mandei bem',
    empolgacao: 'Animado',
    desejo: 'Com vontade',
  },
  direto: {
    tristeza: 'Triste',
    ansioso: 'Ansioso',
    preocupacao: 'Preocupado',
    repulsa: 'Com repulsa',
    nojo: 'Enojado',
    arrependido: 'Arrependido',
    tedio: 'Entediado',
    desinteresse: 'Desinteressado',
    deboa: 'Satisfeito',
    tranquilidade: 'Tranquilo',
    alegria: 'Feliz',
    orgulho: 'Orgulhoso',
    empolgacao: 'Empolgado',
    desejo: 'Querendo muito',
  },
  poetico: {
    tristeza: 'Chuva',
    ansioso: 'Frio na barriga',
    preocupacao: 'Nuvem carregada',
    repulsa: 'Estômago virado',
    nojo: 'Nariz torcido',
    arrependido: 'Volta no tempo',
    tedio: 'Marasmo',
    desinteresse: 'Névoa',
    deboa: 'Calmaria',
    tranquilidade: 'Água parada',
    alegria: 'Sol',
    orgulho: 'Peito estufado',
    empolgacao: 'Fogos',
    desejo: 'Brilho no olho',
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

/** O nome do estilo para a emoção (sem os nomes da pessoa). */
export function nomeNoEstilo(estilo: EstiloNomes, id: string, original: string) {
  return estilo === 'padrao' ? original : (NOMES_POR_ESTILO[estilo][id] ?? original);
}

/** O nome que aparece no app: o da pessoa, senão o do estilo, senão o original. */
export function resolverNome(n: NomesEmocoes, id: string, original: string) {
  return n.proprios[id] ?? nomeNoEstilo(n.estilo, id, original);
}

/** Os nomes da emoção nos quatro estilos, sem repetir (sugestões na folha). */
export function sugestoesDeNome(id: string, original: string) {
  return [...new Set(ESTILOS_NOMES.map((e) => nomeNoEstilo(e.id, id, original)))];
}
