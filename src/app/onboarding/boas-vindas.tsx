import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Aparecer, fimDoTexto, TextoAnimado } from '@/components/animacao';
import { BalaoEmocao } from '@/components/home/BalaoEmocao';
import { BotaoContinuar, TelaOnboarding, useTransicao } from '@/components/onboarding';
import { emocaoPorId } from '@/data/emocoes';
import { useOnboarding } from '@/data/onboarding';
import { usePreferencias } from '@/data/preferencias';
import { useIdioma } from '@/i18n';
import { gap, useTema } from '@/theme';

/**
 * B2 · Boas-vindas — usa o primeiro nome digitado em B1.
 * Figma 2.0.0: "Boas-vindas · padrão" (3002:4027). Balão de emoção de 55 px em cima do texto.
 * O balão de Tranquilidade usa a arte Esperança do Figma.
 */
const LADO_BALAO = 55;
const SAUDACAO = { masculino: 'onboarding.bemVindo', feminino: 'onboarding.bemVinda', neutro: 'onboarding.boasVindas' } as const;

export default function B2BoasVindas() {
  const { cores } = useTema();
  const { t } = useIdioma();
  const { respostas } = useOnboarding();
  const { genero } = usePreferencias();
  const primeiroNome = respostas.nome.split(' ')[0];
  const saudacao = t(SAUDACAO[genero]);
  const titulo = `${saudacao}${primeiroNome ? `, ${primeiroNome}` : ''}.\n${t('onboarding.bomTerAqui')}`;
  const sub = t('onboarding.conhecer');
  const tSub = fimDoTexto(titulo, 400) + 100;
  const transicao = useTransicao();
  const balao = emocaoPorId('tranquilidade');

  return (
    <TelaOnboarding
      transicao={transicao}
      atrasoRodape={fimDoTexto(sub, tSub) + 100}
      rodape={<BotaoContinuar onPress={() => transicao.sair(() => router.push('/onboarding/objetivo'))} />}
    >
      <View style={styles.bloco}>
        {balao ? (
          <Aparecer atraso={100} escalaInicial={0.6} deslocamento={0} style={styles.balao}>
            <BalaoEmocao Svg={balao.Svg} Textura={balao.Textura} circulo={balao.circulo} tamanho={LADO_BALAO} />
          </Aparecer>
        ) : null}
        <TextoAnimado texto={titulo} estilo="Títulos/Médio" atraso={400} />
        <TextoAnimado texto={sub} estilo="Texto/Médio" cor={cores.text.secondary} atraso={tSub} />
      </View>
    </TelaOnboarding>
  );
}

const styles = StyleSheet.create({
  // texto no meio da tela, um pouco acima do centro como no frame
  bloco: { flex: 1, justifyContent: 'center', gap: gap.default, paddingBottom: '20%' },
  balao: { alignSelf: 'center', marginBottom: gap.loose },
});
