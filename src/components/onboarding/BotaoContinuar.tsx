import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { radius, spaceFixo as space, useTema } from '@/theme';
import { useIdioma } from '@/i18n';

import { Texto } from '../Texto';

/**
 * Botão "Continuar" do onboarding, em vidro com o tom do acento (action/primary).
 */
type Props = Omit<PressableProps, 'children' | 'style'> & { rotulo?: string };

export function BotaoContinuar({ rotulo, disabled, ...rest }: Props) {
  const { cores } = useTema();
  const { t } = useIdioma();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: disabled
            ? cores.bg.disabled
            : pressed
              ? cores.action.primary.pressed
              : cores.action.primary.default,
        },
      ]}
      {...rest}
    >
      <Texto
        estilo="Texto/Botões e rótulos"
        cor={disabled ? cores.text.disabled : cores.text.primary}
        style={styles.rotulo}
      >
        {rotulo ?? t('comum.continuar')}
      </Texto>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'stretch',
    paddingHorizontal: space[8],
    paddingVertical: space[16],
    borderRadius: radius.full,
  },
  rotulo: { textAlign: 'center' },
});
