export const perfilSecao = {
  'pt-BR': {
    perfil: 'Seu perfil: foto e @',
    perfilComHandle: (handle: string) => `Seu perfil, @${handle}`,
    verTudoDe: (titulo: string) => `Ver tudo de ${titulo}`,
  },
  en: {
    perfil: 'Your profile: photo and handle',
    perfilComHandle: (handle: string) => `Your profile, @${handle}`,
    verTudoDe: (titulo: string) => `See all of ${titulo}`,
  },
  es: {
    perfil: 'Tu perfil: foto y usuario',
    perfilComHandle: (handle: string) => `Tu perfil, @${handle}`,
    verTudoDe: (titulo: string) => `Ver todo de ${titulo}`,
  },
} as const;
