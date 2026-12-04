import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Aparecer, fimDoTexto, TextoAnimado } from '@/components/animacao';
import { BotaoSegurar, TelaOnboarding, useTransicao } from '@/components/onboarding';
import { useOnboarding } from '@/data/onboarding';
import { useIdioma } from '@/i18n';
import { gap, spaceFixo as space, tempo, useTema } from '@/theme';

/**
 * F2 · Compromisso — segurar conclui o onboarding e abre a Home.
 * Combinado: 3 segundos (o Figma dizia 5); os textos acompanham.
 */
const SEGURAR_MS = tempo.compromisso;
export default function F2Compromisso() {
  const { cores } = useTema();
  const { t } = useIdioma();
  const transicao = useTransicao();
  const { concluir } = useOnboarding();
  const titulo = t('onboarding.compromisso');
  const sub = t('onboarding.compromissoDesc');
  const atrasoSub = fimDoTexto(titulo, 250);
  const atrasoBotao = fimDoTexto(sub, atrasoSub);

  const finalizar = async () => {
    await concluir();
    transicao.sair(() => router.replace('/'));
  };

  return (
    <TelaOnboarding transicao={transicao}>
      <View style={styles.conteudo}>
        <View style={styles.textos}>
          <TextoAnimado texto={titulo} estilo="Títulos/Grande" atraso={250} />
          <TextoAnimado texto={sub} estilo="Texto/Pequeno" cor={cores.text.link} atraso={atrasoSub} />
        </View>

        <View style={styles.base}>
          <Aparecer atraso={atrasoBotao} escalaInicial={0.7} deslocamento={0}>
            <BotaoSegurar duracaoMs={SEGURAR_MS} onCompleto={finalizar} />
          </Aparecer>
          <TextoAnimado
            texto={t('onboarding.segure')}
            estilo="Texto/Pequeno"
            cor={cores.text.link}
            atraso={atrasoBotao + 200}
          />
        </View>
      </View>
    </TelaOnboarding>
  );
}

const styles = StyleSheet.create({
  // combinado: texto e botão agrupados no meio da tela, a 64 px um do outro
  conteudo: { flex: 1, justifyContent: 'center', gap: space[64], paddingBottom: space[48] },
  textos: { gap: gap.default },
  base: { alignItems: 'center', gap: gap.loose },
});
