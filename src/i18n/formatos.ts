import type { Idioma } from './mensagens';

function criarFormatos(idioma: Idioma) {
  return {
    diaCurto: new Intl.DateTimeFormat(idioma, { day: 'numeric', month: 'short' }),
    diaLongo: new Intl.DateTimeFormat(idioma, { day: 'numeric', month: 'long', year: 'numeric' }),
    diaDaSemana: new Intl.DateTimeFormat(idioma, { day: 'numeric', weekday: 'long' }),
    semanaCurta: new Intl.DateTimeFormat(idioma, { weekday: 'short' }),
    mes: new Intl.DateTimeFormat(idioma, { month: 'long' }),
    mesAno: new Intl.DateTimeFormat(idioma, { month: 'long', year: 'numeric' }),
    hora: new Intl.DateTimeFormat(idioma, { hour: '2-digit', minute: '2-digit' }),
    numero: new Intl.NumberFormat(idioma),
    compacto: new Intl.NumberFormat(idioma, { notation: 'compact', maximumFractionDigits: 1 }),
  };
}

export const formatos = {
  'pt-BR': criarFormatos('pt-BR'),
  en: criarFormatos('en'),
  es: criarFormatos('es'),
};
