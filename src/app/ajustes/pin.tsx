import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Botao, Texto } from '@/components';
import { TelaAjustes } from '@/components/ajustes';
import { PontosPin, TecladoPin } from '@/components/diario/TecladoPin';
import { definirPin, PIN_MAX, PIN_MIN } from '@/data/travaDiario';
import { useIdioma } from '@/i18n';
import { space, useTema } from '@/theme';

/**
 * Criar ou trocar o PIN do Diário (issue #12), em dois passos com o passo à vista:
 * 1. escolher de 4 a 6 números; 2. digitar de novo para confirmar. Se não bater, explica e
 * volta ao passo 1. Também é o destino do "Esqueci o PIN", depois do bloqueio do celular.
 */
export default function DefinirPin() {
  const { t } = useIdioma();
  const { cores } = useTema();
  const [primeiro, setPrimeiro] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const confirmando = primeiro !== null;

  const continuar = async () => {
    if (pin.length < PIN_MIN) return;
    if (!confirmando) {
      setPrimeiro(pin);
      setPin('');
      return;
    }
    if (pin !== primeiro) {
      setErro(t('ajustes.pinDiferente'));
      setPrimeiro(null);
      setPin('');
      return;
    }
    await definirPin(pin);
    router.back();
  };

  return (
    <TelaAjustes
      titulo={confirmando ? t('ajustes.pinConfirme') : t('ajustes.pinEscolha')}
      voltar={t('comum.voltar')}
      rodape={
        <Botao
          rotulo={confirmando ? t('ajustes.pinConfirmar') : t('comum.continuar')}
          onPress={() => void continuar()}
          estado={pin.length >= PIN_MIN ? 'normal' : 'desabilitado'}
        />
      }
    >
      <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
        {confirmando ? t('ajustes.passo2') : t('ajustes.passo1')}
      </Texto>
      <Texto cor={erro ? cores.feedback.error : cores.text.secondary} accessibilityLiveRegion="polite">
        {erro ??
          (confirmando
            ? t('ajustes.pinRepita')
            : t('ajustes.pinInstrucao', { min: PIN_MIN, max: PIN_MAX }))}
      </Texto>
      <View style={styles.pin}>
        <PontosPin quantos={pin.length} />
        <TecladoPin
          pin={pin}
          onMudar={(p) => {
            setErro(null);
            setPin(p);
          }}
        />
      </View>
    </TelaAjustes>
  );
}

const styles = StyleSheet.create({
  pin: { gap: space[24], paddingTop: space[16] },
});
