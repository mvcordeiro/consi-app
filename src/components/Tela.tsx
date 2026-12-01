import { usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { inset, gap, useTema } from '@/theme';
import type { ContextoFundo } from '@/theme/fundos';

import { FundoGranulado } from './fundo/FundoGranulado';

type Props = {
  children: ReactNode;
  /** Permite rolar o conteúdo. Padrão: true */
  rolavel?: boolean;
  /** Bordas que respeitam a área segura. Em telas com abas, a aba já cuida da parte de baixo. */
  bordas?: Edge[];
  /** Trava a rolagem por um momento (ex.: enquanto a pessoa arrasta um item de uma lista). */
  travarRolagem?: boolean;
};

function contextoDaRota(rota: string): ContextoFundo {
  const segmento = rota.split('/')[1];
  if (segmento === 'hobby') return 'hobbies';
  if (segmento === 'hobbies' || segmento === 'diario' || segmento === 'ajustes' || segmento === 'pausa') return segmento;
  return 'home';
}

/** Base das telas do app, com margem inset/screen e área segura. */
export function Tela({ children, rolavel = true, bordas = ['top', 'left', 'right'], travarRolagem = false }: Props) {
  const { cores } = useTema();
  const contexto = contextoDaRota(usePathname());
  return (
    <SafeAreaView style={[styles.fundo, { backgroundColor: cores.bg.base }]} edges={bordas}>
      <FundoGranulado contexto={contexto} />
      {rolavel ? (
        <ScrollView contentContainerStyle={styles.conteudo} scrollEnabled={!travarRolagem}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.conteudo, styles.fixo]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1 },
  conteudo: { padding: inset.screen, gap: gap.default },
  fixo: { flex: 1 },
});
