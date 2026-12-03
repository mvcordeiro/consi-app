import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Aparecer, fimDoTexto, TextoAnimado } from '@/components/animacao';
import { BotaoContinuar, TelaOnboarding, useTransicao } from '@/components/onboarding';
import { useOnboarding } from '@/data/onboarding';
import { useIdioma } from '@/i18n';
import { borderWidth, gap, spaceFixo as space, tipografia, useTema } from '@/theme';

/**
 * B1 · Nome — "Como podemos te chamar?"
 * Combinado: sem ícone/progresso, tudo centralizado; Continuar ativo só com nome.
 */
// quebra de linha igual ao Figma (caixa de 262 px)
const T_TITULO = 150;

export default function B1Nome() {
  const { cores } = useTema();
  const { t } = useIdioma();
  const titulo = t('onboarding.perguntaNome');
  const atrasoCampo = fimDoTexto(titulo, T_TITULO);
  const { respostas, atualizar } = useOnboarding();
  const [nome, setNome] = useState(respostas.nome);
  const valido = nome.trim().length > 0;
  const transicao = useTransicao();

  const seguir = () => {
    if (!valido) return;
    atualizar({ nome: nome.trim() });
    transicao.sair(() => router.push('/onboarding/genero'));
  };

  return (
    <TelaOnboarding
      transicao={transicao}
      evitarTeclado
      atrasoRodape={atrasoCampo + 150}
      rodape={<BotaoContinuar disabled={!valido} onPress={seguir} />}
    >
      <View style={styles.bloco}>
        <TextoAnimado texto={titulo} estilo="Títulos/Médio" atraso={T_TITULO} />
        <Aparecer atraso={atrasoCampo} style={[styles.campo, { borderBottomColor: cores.icon.primary }]}>
          <TextInput
            value={nome}
            onChangeText={setNome}
            onSubmitEditing={seguir}
            placeholder={t('onboarding.digite')}
            placeholderTextColor={cores.text.tertiary}
            autoCapitalize="words"
            autoComplete="name"
            returnKeyType="next"
            accessibilityLabel={t('onboarding.seuNome')}
            style={[tipografia['Texto/Médio'], styles.entrada, { color: cores.text.primary }]}
          />
        </Aparecer>
      </View>
    </TelaOnboarding>
  );
}

const styles = StyleSheet.create({
  bloco: { gap: gap.section + space[24] },
  campo: {
    borderBottomWidth: borderWidth.thin,
    paddingHorizontal: space[8],
    paddingVertical: space[16],
  },
  entrada: { padding: 0, textAlign: 'center', outlineStyle: 'none' } as object,
});
