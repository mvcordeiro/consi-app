import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useIdioma } from '@/i18n';
import { space, useTema } from '@/theme';

import { Botao } from '../Botao';
import { Texto } from '../Texto';
import { mensagemErro } from './rotulos';

/** Carregando: indicador centralizado, anunciado ao leitor de tela. */
export function Carregando({ rotulo }: { rotulo?: string }) {
  const { cores } = useTema();
  const { t } = useIdioma();
  return (
    <View style={styles.centro} accessible accessibilityLabel={rotulo ?? t('comunidade.carregando')} accessibilityLiveRegion="polite">
      <ActivityIndicator color={cores.tinta.primary.default} />
    </View>
  );
}

/** Erro da nuvem com a frase certa e o botão de tentar de novo. */
export function FalhaNuvem({ erro, onTentar }: { erro: unknown; onTentar: () => void }) {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  return (
    <View style={styles.centro} accessibilityLiveRegion="polite">
      <Texto estilo="Títulos/Pequeno" style={styles.texto}>
        {t('comunidade.falhaCarregar')}
      </Texto>
      <Texto cor={cores.text.secondary} style={styles.texto}>
        {mensagemErro(erro, idioma)}
      </Texto>
      <Botao rotulo={t('comunidade.tentarNovamente')} estilo="secundario" onPress={onTentar} />
    </View>
  );
}

/** Lista vazia: título, explicação e uma ação opcional. */
export function Vazio({ titulo, descricao, acao }: { titulo: string; descricao?: string; acao?: { rotulo: string; onPress: () => void } }) {
  const { cores } = useTema();
  return (
    <View style={styles.centro}>
      <Texto estilo="Títulos/Pequeno" style={styles.texto}>
        {titulo}
      </Texto>
      {descricao ? (
        <Texto cor={cores.text.secondary} style={styles.texto}>
          {descricao}
        </Texto>
      ) : null}
      {acao ? <Botao rotulo={acao.rotulo} estilo="secundario" onPress={acao.onPress} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: 'center', justifyContent: 'center', gap: space[12], paddingVertical: space[48], paddingHorizontal: space[16] },
  texto: { textAlign: 'center' },
});
