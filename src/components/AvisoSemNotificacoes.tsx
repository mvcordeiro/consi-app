import { StyleSheet, View } from 'react-native';

import { pedirNotificacoes, usePermissoes } from '@/data/vigia';
import { useIdioma } from '@/i18n';
import { space, useTema } from '@/theme';

import { Botao } from './Botao';
import { Texto } from './Texto';

const textos = {
  'pt-BR': { aviso: 'O Android não está permitindo notificações do Consi, então os lembretes não aparecem.', permitir: 'Permitir notificações' },
  en: { aviso: 'Android is not allowing notifications from Consi, so reminders will not appear.', permitir: 'Allow notifications' },
  es: { aviso: 'Android no está permitiendo notificaciones de Consi, así que los recordatorios no aparecen.', permitir: 'Permitir notificaciones' },
};

/**
 * Embaixo de uma chave de lembretes ligada (issue #80): se o Android nega as notificações, a
 * chave ligada não basta. Diz isso e leva aos ajustes. Relê ao voltar dos Ajustes do Android.
 */
export function AvisoSemNotificacoes({ ligado }: { ligado: boolean }) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const { permissoes, reler } = usePermissoes();
  if (!ligado || permissoes.notificacoes) return null;
  const texto = textos[idioma];
  return (
    <View style={styles.aviso}>
      <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
        {texto.aviso}
      </Texto>
      <Botao
        rotulo={texto.permitir}
        estilo="secundario"
        onPress={async () => {
          await pedirNotificacoes();
          reler();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  aviso: { gap: space[8] },
});
