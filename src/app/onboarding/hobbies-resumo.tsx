import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Aparecer, fimDoTexto, TextoAnimado } from '@/components/animacao';
import { Bolha, BotaoContinuar, TelaOnboarding, useTransicao } from '@/components/onboarding';
import { hobbyInfo } from '@/data/catalogo';
import { hobbies } from '@/data/hobbies';
import { useOnboarding } from '@/data/onboarding';
import { useIdioma } from '@/i18n';
import { borderWidth, gap, spaceFixo as space, useTema } from '@/theme';
import { useMovimentoReduzido } from '@/data/preferencias';

/**
 * D5 · Resumo dos hobbies — "Leitura, música e escrita. Boas ideias para o tempo que sobrar."
 * Figma desenhado para 3 escolhas (triângulo). Com 2: lado a lado; com 1: no centro.
 * Com 4 ou mais: as bolhas, menores, formam um círculo.
 *
 * Os dois anéis "respiram" (crescem e encolhem, um defasado do outro) e têm
 * tamanho proporcional ao grupo de bolhas do centro: mantêm a mesma folga do
 * Figma (anel 1 a 28 px do grupo, anel 2 a 82 px) e nunca passam da largura da tela.
 */
const TAMANHO = 103;
const FOLGA_ANEL_1 = 28;
const FOLGA_ANEL_2 = 82;
/** Até quantos caracteres a lista de hobbies cabe no título (ex.: "Leitura, música e escrita"). */
const LIMITE_LISTA = 32;

// deslocamento do centro de cada bolha em relação ao centro dos anéis (Figma)
const POSICOES: Record<number, { dx: number; dy: number }[]> = {
  1: [{ dx: 0, dy: 0 }],
  2: [
    { dx: -52.5, dy: 0 },
    { dx: 52.5, dy: 0 },
  ],
  3: [
    { dx: -51.5, dy: 26.5 },
    { dx: 53.5, dy: 26.5 },
    { dx: 0, dy: -63 },
  ],
};

/** Tamanho da bolha: o do Figma até 3; menor quando há mais hobbies. */
function tamanhoDaBolha(n: number) {
  return n <= 3 ? TAMANHO : n <= 5 ? 84 : 72;
}

/** Posições das bolhas: as do Figma até 3; com mais, um círculo sem sobreposição. */
function posicoes(n: number): { dx: number; dy: number }[] {
  if (POSICOES[n]) return POSICOES[n];
  const lado = tamanhoDaBolha(n) + space[8];
  const raio = lado / 2 / Math.sin(Math.PI / n);
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { dx: Math.cos(a) * raio, dy: Math.sin(a) * raio };
  });
}

/** Raio do grupo: do centro até a borda da bolha mais distante. */
function raioDoGrupo(n: number) {
  return Math.max(...posicoes(n).map((p) => Math.hypot(p.dx, p.dy))) + tamanhoDaBolha(n) / 2;
}

export default function D5HobbiesResumo() {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  const { width } = useWindowDimensions();
  const { respostas } = useOnboarding();
  const transicao = useTransicao();
  const escolhidos = respostas.hobbies;

  const nomes = escolhidos.map((id, i) => {
    const h = hobbyInfo(id, idioma);
    return i === 0 || h.categoria === 'meus' ? h.nome : h.nome.toLocaleLowerCase(idioma);
  });
  const conjuncao = idioma === 'en' ? 'and' : idioma === 'es' ? 'y' : 'e';
  const lista = nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} ${conjuncao} ${nomes[nomes.length - 1]}` : (nomes[0] ?? '');
  // Nomes longos viram um parágrafo: aí o título só conta, e os nomes ficam nas bolhas.
  const titulo =
    nomes.length === 1
      ? t('onboarding.hobbyResumoUm', { lista })
      : lista.length <= LIMITE_LISTA
        ? t('onboarding.hobbyResumoVarios', { lista })
        : nomes.length === 2
          ? t('onboarding.hobbyResumoDois')
          : nomes.length === 3
            ? t('onboarding.hobbyResumoTres')
            : t('onboarding.hobbyResumoMuitos', { n: nomes.length });
  const subtitulo = t('onboarding.hobbiesResumoDesc');
  const tSub = fimDoTexto(titulo, 100);
  const tCirculos = fimDoTexto(subtitulo, tSub);

  const n = Math.max(1, escolhidos.length);
  const grupo = raioDoGrupo(n);
  const tamanho = tamanhoDaBolha(n);
  const lugares = posicoes(n);
  const limite = width / 2 - space[8];
  const raio2 = Math.min(grupo + FOLGA_ANEL_2, limite);
  const raio1 = Math.min(grupo + FOLGA_ANEL_1, raio2 - space[24]);
  const lado = raio2 * 2;
  const centro = lado / 2;

  return (
    <TelaOnboarding
      transicao={transicao}
      atrasoRodape={tCirculos + 600}
      rodape={<BotaoContinuar onPress={() => transicao.sair(() => router.push('/onboarding/permissoes'))} />}
    >
      <View style={styles.cabecalho}>
        <TextoAnimado texto={titulo} estilo="Títulos/Médio" atraso={100} />
        <TextoAnimado texto={subtitulo} estilo="Texto/Pequeno" cor={cores.text.secondary} atraso={tSub} />
      </View>

      <View style={styles.area}>
        <Aparecer atraso={tCirculos} escalaInicial={0.85} deslocamento={0} style={{ width: lado, height: lado }}>
          <Anel raio={raio2} centro={centro} cor={cores.border.focus} atraso={0} />
          <Anel raio={raio1} centro={centro} cor={cores.border.focus} atraso={700} />
          {escolhidos.map((h, i) => {
            const p = lugares[i];
            return (
              <Aparecer
                key={h}
                atraso={tCirculos + 200 + i * 120}
                escalaInicial={0.6}
                deslocamento={0}
                style={{
                  position: 'absolute',
                  left: centro + p.dx - tamanho / 2,
                  top: centro + p.dy - tamanho / 2,
                }}
              >
                <Bolha
                  Icone={hobbies[h].IconeResumo}
                  rotulo={hobbyInfo(h, idioma).nome}
                  tamanho={tamanho}
                  larguraRotulo={tamanho - 15}
                  selecionada
                />
              </Aparecer>
            );
          })}
        </Aparecer>
      </View>
    </TelaOnboarding>
  );
}

/** Anel que cresce e encolhe devagar, como uma respiração. */
function Anel({ raio, centro, cor, atraso }: { raio: number; centro: number; cor: string; atraso: number }) {
  const [v] = useState(() => new Animated.Value(0));
  const parado = useMovimentoReduzido();

  useEffect(() => {
    if (parado) return;
    const ida = { duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' };
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, ...ida }),
        Animated.timing(v, { toValue: 0, ...ida }),
      ]),
    );
    const t = setTimeout(() => loop.start(), atraso);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [atraso, v, parado]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: centro - raio,
        top: centro - raio,
        width: raio * 2,
        height: raio * 2,
        borderRadius: raio,
        borderWidth: borderWidth.thin,
        borderColor: cor,
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] }) }],
      }}
    />
  );
}

const styles = StyleSheet.create({
  cabecalho: { gap: gap.default },
  area: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: space[16] },
});
