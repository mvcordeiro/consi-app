import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Texto } from '@/components';
import { Carregando, dataLonga, FalhaNuvem, TelaAjustes, useCarregar, Vazio } from '@/components/comunidade';
import { listarNovidades, marcarNovidadesVistas } from '@/data/nuvem/novidades';
import type { TipoItemVersao, Versao } from '@/data/nuvem/tipos';
import { useIdioma } from '@/i18n';
import { traduzirNovidade } from '@/i18n/novidades';
import { space, useTema } from '@/theme';

const ORDEM_ITENS: TipoItemVersao[] = ['novo', 'melhoria', 'correcao'];

/**
 * Ajustes → Novidades: o que mudou em cada versão publicada, da mais nova para a mais antiga.
 * Abre offline com a última cópia (e avisa). Ao abrir, marca a versão mais nova como vista,
 * o que apaga o ponto de "novo" em Ajustes.
 */
export default function Novidades() {
  const { t } = useIdioma();
  const { cores } = useTema();
  const { dados, erro, carregando, tentarDeNovo } = useCarregar(() => listarNovidades(), []);

  useEffect(() => {
    if (dados?.versoes.length) void marcarNovidadesVistas(dados.versoes);
  }, [dados]);

  let corpo;
  if (carregando) corpo = <Carregando rotulo={t('ajustes.carregandoNovidades')} />;
  else if (erro || !dados) corpo = <FalhaNuvem erro={erro} onTentar={tentarDeNovo} />;
  else if (!dados.versoes.length) corpo = <Vazio titulo={t('ajustes.semNovidades')} descricao={t('ajustes.semNovidadesDesc')} />;
  else
    corpo = (
      <>
        {dados.origem === 'cache' ? (
          <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} accessibilityLiveRegion="polite">
            {t('ajustes.novidadesOffline')}
          </Texto>
        ) : null}
        {dados.versoes.map((v, i) => (
          <CartaoVersao key={v.id} versao={v} maisNova={i === 0} />
        ))}
      </>
    );

  return <TelaAjustes titulo={t('ajustes.novidades')} voltar={t('ajustes.comunidade')}>{corpo}</TelaAjustes>;
}

function CartaoVersao({ versao, maisNova }: { versao: Versao; maisNova: boolean }) {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  return (
    <View style={[styles.cartao, !maisNova && { marginTop: space[8] }]} accessible={false}>
      <View>
        <Texto estilo="Títulos/Pequeno" accessibilityRole="header">
          {versao.titulo ? `${traduzirNovidade(idioma, versao.versao, versao.titulo)} · ${versao.versao}` : t('ajustes.versao', { versao: versao.versao })}
        </Texto>
        <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
          {`${maisNova ? `${t('ajustes.versaoAtual')} · ` : ''}${dataLonga(versao.data, idioma)}`}
        </Texto>
      </View>

      {ORDEM_ITENS.map((tipo) => {
        const itens = versao.itens.filter((i) => i.tipo === tipo);
        if (!itens.length) return null;
        return (
          <View key={tipo} style={styles.grupo}>
            <Texto estilo="Texto/Botões e rótulos">{t(tipo === 'novo' ? 'ajustes.itemNovo' : tipo === 'melhoria' ? 'ajustes.itemMelhoria' : 'ajustes.itemCorrecao')}</Texto>
            {itens.map((item, i) => (
              <View key={i} style={styles.item}>
                <Texto cor={cores.text.secondary}>•</Texto>
                <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} style={styles.flex}>
                  {traduzirNovidade(idioma, versao.versao, item.texto)}
                </Texto>
              </View>
            ))}
          </View>
        );
      })}

      {versao.sugestoes.length ? (
        <View style={[styles.grupo, styles.ideias, { borderTopColor: cores.border.subtle }]}>
          <Texto estilo="Texto/Botões e rótulos">{t('ajustes.ideiasComunidade')}</Texto>
          {versao.sugestoes.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => router.push({ pathname: '/ajustes/sugestoes/[id]', params: { id: s.id } })}
              accessibilityRole="link"
              style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}
            >
              <Texto estilo="Texto/Pequeno" cor={cores.text.link} style={styles.flex}>
                {s.titulo}
              </Texto>
              <Texto estilo="Texto/Pequeno" cor={cores.icon.secondary}>
                ›
              </Texto>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: { gap: space[12], paddingVertical: space[16] },
  grupo: { gap: space[4] },
  item: { flexDirection: 'row', gap: space[8], alignItems: 'flex-start', minHeight: 24 },
  ideias: { borderTopWidth: 1, paddingTop: space[12] },
  flex: { flex: 1 },
});
