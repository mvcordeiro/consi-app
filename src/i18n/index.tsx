import { useLocales } from 'expo-localization';
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { ConsiPausa } from '../../modules/consi-pausa';
import { atualizarIdiomaLembreteDiario } from '@/data/lembreteDiario';
import { atualizarIdiomaConvitePiloto } from '@/data/piloto';
import { definirPreferencias, usePreferencias } from '@/data/preferencias';
import { definirIdiomaTrava } from '@/data/travaDiario';

import { idiomaDosLocales, traduzir, type Idioma, type PreferenciaIdioma } from './mensagens';

export type { Idioma, PreferenciaIdioma } from './mensagens';

type ContextoIdioma = {
  idioma: Idioma;
  preferencia: PreferenciaIdioma;
  definirIdioma: (idioma: PreferenciaIdioma) => void;
  t: (chave: Parameters<typeof traduzir>[1], valores?: Parameters<typeof traduzir>[2]) => string;
};

function definirIdioma(idioma: PreferenciaIdioma) {
  definirPreferencias({ idioma });
}

const Contexto = createContext<ContextoIdioma>({
  idioma: 'pt-BR',
  preferencia: 'sistema',
  definirIdioma,
  t: (chave, valores) => traduzir('pt-BR', chave, valores),
});

export function IdiomaProvider({ children }: { children: ReactNode }) {
  const locales = useLocales();
  const { idioma: preferencia } = usePreferencias();
  const idioma = preferencia === 'sistema'
    ? idiomaDosLocales(locales.map(({ languageTag }) => languageTag))
    : preferencia;
  const valor = useMemo<ContextoIdioma>(() => ({
    idioma,
    preferencia,
    definirIdioma,
    t: (chave, valores) => traduzir(idioma, chave, valores),
  }), [idioma, preferencia]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.documentElement.lang = idioma;
  }, [idioma]);

  useEffect(() => {
    atualizarIdiomaLembreteDiario(idioma);
    atualizarIdiomaConvitePiloto(idioma);
    definirIdiomaTrava(idioma);
    ConsiPausa?.definirIdioma?.(idioma);
  }, [idioma]);

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useIdioma() {
  return useContext(Contexto);
}
