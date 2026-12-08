import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Texto } from '@/components';
import { Aparecer, fimDoTexto, TextoAnimado } from '@/components/animacao';
import { Filtro } from '@/components/Filtro';
import { BotaoContinuar, TelaOnboarding, useTransicao } from '@/components/onboarding';
import { GENEROS, nomeNoEstilo, type Genero } from '@/data/nomesEmocoes';
import { definirPreferencias } from '@/data/preferencias';
import { useIdioma } from '@/i18n';
import { gap, spaceFixo as space, useTema } from '@/theme';

/**
 * B1b · Gênero — "Como prefere que a gente se refira a você?" (logo depois do nome).
 * Leve e opcional: define o gênero dos nomes das emoções (Empolgado, Empolgada; no neutro, Alegre ou Empolgado).
 * Pular fica no neutro. Dá para trocar depois em Ajustes → Personalizar.
 */
const T_TITULO = 150;

export default function B1bGenero() {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  // Nenhuma opção marcada no começo (testes 2.1): sem escolha, segue no neutro.
  const [genero, setGenero] = useState<Genero | null>(null);
  const efetivo = genero ?? 'neutro';
  const transicao = useTransicao();
  const titulo = t('onboarding.perguntaGenero');
  const atrasoOpcoes = fimDoTexto(titulo, T_TITULO);
  const exemplo = idioma === 'pt-BR'
    ? nomeNoEstilo('padrao', 'empolgacao', efetivo)
    : t(efetivo === 'feminino' ? 'onboarding.exemploFeminino' : 'onboarding.exemploMasculino');

  const seguir = (g: Genero) => {
    definirPreferencias({ genero: g });
    transicao.sair(() => router.push('/onboarding/boas-vindas'));
  };

  return (
    <TelaOnboarding
      transicao={transicao}
      atrasoRodape={atrasoOpcoes + 300}
      rodape={
        <View style={styles.rodape}>
          <BotaoContinuar onPress={() => seguir(efetivo)} />
          <Pressable
            onPress={() => seguir('neutro')}
            accessibilityRole="button"
            accessibilityHint={t('onboarding.pularGenero')}
            hitSlop={space[12]}
          >
            <Texto estilo="Texto/Botões e rótulos" cor={cores.text.secondary} style={styles.centro}>
              {t('comum.pular')}
            </Texto>
          </Pressable>
        </View>
      }
    >
      <View style={styles.bloco}>
        <TextoAnimado texto={titulo} estilo="Títulos/Médio" atraso={T_TITULO} />
        <Aparecer atraso={atrasoOpcoes} style={styles.escolha}>
          <View style={styles.opcoes} accessibilityRole="radiogroup">
            {GENEROS.map((g) => (
              <Filtro key={g.id} rotulo={t(`onboarding.${g.id}`)} ativo={genero === g.id} onPress={() => setGenero(g.id)} />
            ))}
          </View>
          <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} style={styles.centro}>
            {t('onboarding.exemploGenero', { emocao: exemplo })}
          </Texto>
        </Aparecer>
      </View>
    </TelaOnboarding>
  );
}

const styles = StyleSheet.create({
  bloco: { gap: gap.section + space[24] },
  escolha: { gap: gap.loose },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[8] },
  centro: { textAlign: 'center' },
  rodape: { gap: space[16] },
});
