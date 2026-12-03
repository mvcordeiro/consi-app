import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { hobbyInfo } from '@/data/catalogo';
import type { Hobby } from '@/data/onboarding';
import { useIdioma } from '@/i18n';
import { borderWidth, radius, space, useTema } from '@/theme';

import { Texto } from '../Texto';

/**
 * Abas de "Suas atividades" (Figma 671:5350): rótulos em Texto/Médio, 40 px entre eles;
 * a aba ativa ganha o sublinhado border/focus de 2 px. Rola na horizontal até a borda da tela.
 * A primeira aba, "Todas" (`ativo = null`), mostra as atividades de todos os hobbies.
 */
export function AbasHobbies({
  hobbies,
  ativo,
  onEscolher,
  margem,
}: {
  hobbies: Hobby[];
  ativo: Hobby | null;
  onEscolher: (h: Hobby | null) => void;
  margem: number;
}) {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -margem }}
      contentContainerStyle={[styles.trilho, { paddingHorizontal: margem }]}
    >
      {([null, ...hobbies] as (Hobby | null)[]).map((h) => {
        const sel = h === ativo;
        return (
          <Pressable
            key={h ?? 'todas'}
            onPress={() => onEscolher(h)}
            accessibilityRole="tab"
            accessibilityState={{ selected: sel }}
            hitSlop={{ top: 10, bottom: 10, left: 16, right: 16 }}
          >
            <View style={[styles.aba, { borderColor: sel ? cores.vidro.borda : 'transparent', backgroundColor: sel ? cores.vidro.ativo : cores.vidro.suave }]}>
              <Texto estilo="Texto/Médio" style={styles.rotulo}>
                {h ? hobbyInfo(h, idioma).nome : t('hobbies.todas')}
              </Texto>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  trilho: { gap: space[12], alignItems: 'flex-start' },
  aba: { paddingVertical: space[4], paddingHorizontal: space[12], borderWidth: borderWidth.thin, borderRadius: radius.pill },
  rotulo: { textAlign: 'center' },
});
