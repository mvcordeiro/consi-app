import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Texto } from '@/components';
import { Aparecer, fimDoTexto, TextoAnimado } from '@/components/animacao';
import { Filtro } from '@/components/Filtro';
import { BotaoContinuar, TelaOnboarding, useTransicao } from '@/components/onboarding';
import { GENEROS, nomeNoEstilo, type Genero } from '@/data/nomesEmocoes';
import { definirPreferencias, preferenciasAtuais } from '@/data/preferencias';
import { gap, spaceFixo as space, useTema } from '@/theme';

/**
 * B1b · Gênero — "Como prefere que a gente se refira a você?" (logo depois do nome).
 * Leve e opcional: define o gênero dos nomes das emoções (Empolgado, Empolgada; no neutro, Alegre ou Empolgado).
 * Pular fica no neutro. Dá para trocar depois em Ajustes → Personalizar.
 */
const TITULO = 'Como prefere que a gente\nse refira a você?';
const T_TITULO = 150;
const T_OPCOES = fimDoTexto(TITULO, T_TITULO);

export default function B1bGenero() {
  const { cores } = useTema();
  const [genero, setGenero] = useState<Genero>(preferenciasAtuais().genero);
  const transicao = useTransicao();

  const seguir = (g: Genero) => {
    definirPreferencias({ genero: g });
    transicao.sair(() => router.push('/onboarding/boas-vindas'));
  };

  return (
    <TelaOnboarding
      transicao={transicao}
      atrasoRodape={T_OPCOES + 300}
      rodape={
        <View style={styles.rodape}>
          <BotaoContinuar onPress={() => seguir(genero)} />
          <Pressable
            onPress={() => seguir('neutro')}
            accessibilityRole="button"
            accessibilityHint="Segue com o jeito neutro"
            hitSlop={space[12]}
          >
            <Texto estilo="Texto/Botões e rótulos" cor={cores.text.secondary} style={styles.centro}>
              Pular
            </Texto>
          </Pressable>
        </View>
      }
    >
      <View style={styles.bloco}>
        <TextoAnimado texto={TITULO} estilo="Títulos/Destaque" atraso={T_TITULO} />
        <Aparecer atraso={T_OPCOES} style={styles.escolha}>
          <View style={styles.opcoes} accessibilityRole="radiogroup">
            {GENEROS.map((g) => (
              <Filtro key={g.id} rotulo={g.nome} ativo={genero === g.id} onPress={() => setGenero(g.id)} />
            ))}
          </View>
          <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} style={styles.centro}>
            {`Nas emoções, você vai ver "${nomeNoEstilo('padrao', 'empolgacao', genero)}".`}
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
