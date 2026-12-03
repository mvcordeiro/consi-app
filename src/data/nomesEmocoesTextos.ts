import type { Idioma } from '@/i18n';

import type { Emocao } from './emocoes';
import { idEmocaoAtual, type EstiloNomes } from './nomesEmocoes';
import { preferenciasAtuais } from './preferencias';

type Flexao = string | readonly [masculino: string, feminino: string];

type NomeTraduzido = Readonly<Record<Exclude<Idioma, 'pt-BR'>, Flexao>>;
type NomesPorId = Readonly<Partial<Record<string, NomeTraduzido>>>;

const nomes: Readonly<Record<EstiloNomes, NomesPorId>> = {
  padrao: {
    tristeza: { en: 'Sad', es: 'Triste' },
    repulsa: { en: 'Disgusted', es: ['Asqueado', 'Asqueada'] },
    ansioso: { en: 'Anxious', es: ['Ansioso', 'Ansiosa'] },
    tedio: { en: 'Bored', es: ['Aburrido', 'Aburrida'] },
    deboa: { en: 'At ease', es: 'A gusto' },
    alegria: { en: 'Joyful', es: 'Alegre' },
    empolgacao: { en: 'Excited', es: ['Entusiasmado', 'Entusiasmada'] },
    arrependido: { en: 'Regretful', es: ['Arrepentido', 'Arrepentida'] },
    nojo: { en: 'Uncomfortable', es: ['Incómodo', 'Incómoda'] },
    preocupacao: { en: 'Worried', es: ['Preocupado', 'Preocupada'] },
    desinteresse: { en: 'Uninterested', es: ['Desinteresado', 'Desinteresada'] },
    tranquilidade: { en: 'Calm', es: ['Tranquilo', 'Tranquila'] },
    orgulho: { en: 'Proud', es: ['Orgulloso', 'Orgullosa'] },
    desejo: { en: 'Longing', es: ['Deseoso', 'Deseosa'] },
  },
  leve: {
    tristeza: { en: 'Down', es: 'De bajón' },
    ansioso: { en: 'Restless', es: ['Inquieto', 'Inquieta'] },
    preocupacao: { en: 'Hung up on it', es: 'Dándole vueltas' },
    repulsa: { en: 'Queasy', es: ['Revuelto', 'Revuelta'] },
    nojo: { en: 'A bit grossed out', es: 'Con un poco de asco' },
    arrependido: { en: 'I slipped up', es: 'Metí la pata' },
    tedio: { en: 'Meh', es: 'Sin ganas' },
    desinteresse: { en: 'Whatever', es: 'Me da igual' },
    deboa: { en: 'Relaxed', es: ['Relajado', 'Relajada'] },
    tranquilidade: { en: 'Nice and calm', es: 'En calma' },
    alegria: { en: 'Glad', es: ['Contento', 'Contenta'] },
    orgulho: { en: 'I did well', es: 'Me salió bien' },
    empolgacao: { en: 'Pumped', es: 'Con ánimo' },
    desejo: { en: 'Really into it', es: ['Enganchado', 'Enganchada'] },
  },
  direto: {
    tristeza: { en: 'Sad', es: 'Triste' },
    ansioso: { en: 'Anxious', es: ['Ansioso', 'Ansiosa'] },
    preocupacao: { en: 'Worried', es: ['Preocupado', 'Preocupada'] },
    repulsa: { en: 'Repulsed', es: ['Repugnado', 'Repugnada'] },
    nojo: { en: 'Grossed out', es: ['Asqueado', 'Asqueada'] },
    arrependido: { en: 'Regretful', es: ['Arrepentido', 'Arrepentida'] },
    tedio: { en: 'Bored', es: ['Aburrido', 'Aburrida'] },
    desinteresse: { en: 'Uninterested', es: ['Desinteresado', 'Desinteresada'] },
    deboa: { en: 'Satisfied', es: ['Satisfecho', 'Satisfecha'] },
    tranquilidade: { en: 'Calm', es: ['Tranquilo', 'Tranquila'] },
    alegria: { en: 'Happy', es: 'Feliz' },
    orgulho: { en: 'Proud', es: ['Orgulloso', 'Orgullosa'] },
    empolgacao: { en: 'Excited', es: ['Entusiasmado', 'Entusiasmada'] },
    desejo: { en: 'Wanting it badly', es: 'Con muchas ganas' },
  },
  poetico: {
    tristeza: { en: 'Cloudy', es: ['Nublado', 'Nublada'] },
    ansioso: { en: 'On edge', es: 'Con la piel de gallina' },
    preocupacao: { en: 'Under a heavy cloud', es: 'Bajo una nube gris' },
    repulsa: { en: 'With a turned stomach', es: 'Con el estómago revuelto' },
    nojo: { en: 'With a wrinkled nose', es: 'Con la nariz arrugada' },
    arrependido: { en: 'Turning back time', es: 'Volviendo atrás en el tiempo' },
    tedio: { en: 'Stuck in a rut', es: 'En el hastío' },
    desinteresse: { en: 'In the fog', es: 'En la niebla' },
    deboa: { en: 'In a quiet spell', es: 'En calma' },
    tranquilidade: { en: 'Like still water', es: 'Como agua quieta' },
    alegria: { en: 'Sunlit', es: ['Lleno de sol', 'Llena de sol'] },
    orgulho: { en: 'Chest held high', es: 'Con el pecho en alto' },
    empolgacao: { en: 'Setting off fireworks', es: 'Lanzando fuegos artificiales' },
    desejo: { en: 'Dazzled', es: ['Deslumbrado', 'Deslumbrada'] },
  },
};

/** Preserva os nomes escritos pela pessoa e localiza os nomes oferecidos pelo app. */
export function nomeDaEmocaoNoIdioma(emocao: Emocao, idioma: Idioma): string {
  if (idioma === 'pt-BR') return emocao.nome;
  const { genero, nomesEmocoes } = preferenciasAtuais();
  const id = idEmocaoAtual(emocao.id);
  const proprio = nomesEmocoes.proprios[id];
  if (proprio) return proprio;
  const flexao = (nomes[nomesEmocoes.estilo][id] ?? nomes.padrao[id])?.[idioma];
  if (!flexao) return emocao.nome;
  return typeof flexao === 'string' ? flexao : flexao[genero === 'feminino' ? 1 : 0];
}
