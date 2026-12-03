import { Pressable, StyleSheet, View } from 'react-native';

import { Texto } from '@/components';
import { Ajuste, TelaAjustes } from '@/components/ajustes';
import { useIdioma, type Idioma } from '@/i18n';
import { radius, size, space, useTema } from '@/theme';

const IDIOMAS = [
  ['pt-BR', 'Português (Brasil)'],
  ['en', 'English'],
  ['es', 'Español'],
] as const satisfies readonly (readonly [Idioma, string])[];

export default function PaginaIdioma() {
  const { cores } = useTema();
  const { definirIdioma, preferencia, t } = useIdioma();
  const titulo = t('idioma.titulo');
  const opcoes = [['sistema', t('idioma.sistema')], ...IDIOMAS] as const;

  return (
    <TelaAjustes>
      <Ajuste titulo={titulo} descricao={t('idioma.descricao')}>
        <View accessibilityRole="radiogroup" accessibilityLabel={titulo}>
          {opcoes.map(([valor, rotulo]) => {
            const marcado = valor === preferencia;
            return (
              <Pressable
                key={valor}
                accessibilityRole="radio"
                accessibilityState={{ checked: marcado }}
                aria-checked={marcado}
                accessibilityLabel={rotulo}
                onPress={() => definirIdioma(valor)}
                style={({ pressed }) => [
                  styles.opcao,
                  (marcado || pressed) && { backgroundColor: cores.vidro.ativo },
                ]}
              >
                <Texto estilo="Texto/Médio" style={styles.rotulo}>{rotulo}</Texto>
                <View style={[styles.radio, { borderColor: cores.icon.primary }]}>
                  {marcado ? <View style={[styles.marcador, { backgroundColor: cores.icon.primary }]} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </Ajuste>
    </TelaAjustes>
  );
}

const styles = StyleSheet.create({
  opcao: {
    minHeight: size['touch-target'],
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space[12],
    borderRadius: radius.md,
  },
  rotulo: { flex: 1 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcador: { width: 10, height: 10, borderRadius: 5 },
});
