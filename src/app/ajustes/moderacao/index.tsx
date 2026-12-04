import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { Botao, Filtro, Texto, useAviso } from '@/components';
import {
  Carregando,
  CardSugestao,
  Chip,
  dataLonga,
  estilosLista,
  FalhaNuvem,
  TelaAjustes,
  TituloLista,
  useCarregar,
  Vazio,
} from '@/components/comunidade';
import { Divisoria } from '@/components/ajustes';
import { contarFila, fila, listarVersoes, sairAdmin, souAdmin } from '@/data/nuvem/moderacao';
import type { Moderacao, SugestaoModeracao, Versao } from '@/data/nuvem/tipos';
import { useIdioma } from '@/i18n';
import { moderacaoMensagens } from '@/i18n/moderacao';
import { space, useTema } from '@/theme';

type Aba = Moderacao | 'versoes';

const ABAS: Aba[] = ['pendente', 'publicada', 'rejeitada', 'escondida', 'versoes'];

type Item = { tipo: 'sugestao'; s: SugestaoModeracao } | { tipo: 'versao'; v: Versao };

/**
 * Painel de moderação (só admin). Fila por estado: Pendentes (mais antigas primeiro), Publicadas,
 * Rejeitadas e Escondidas (inclui as que caíram por denúncia), com contadores; e Versões, para
 * escrever o changelog. Sem sessão de admin, manda para o login.
 */
export default function PainelModeracao() {
  const { idioma } = useIdioma();
  const t = moderacaoMensagens[idioma];
  const { cores } = useTema();
  const [aba, setAba] = useState<Aba>('pendente');
  const [aviso, mostrarAviso] = useAviso({ comBarra: false });

  const { dados, setDados, erro, carregando, atualizando, recarregar, tentarDeNovo } = useCarregar(async () => {
    if (!(await souAdmin())) {
      router.replace('/ajustes/admin-entrar');
      return null;
    }
    const [contagem, itens] = await Promise.all([
      contarFila(),
      aba === 'versoes'
        ? listarVersoes().then((l) => l.map((v): Item => ({ tipo: 'versao', v })))
        : fila(aba).then((l) => l.map((s): Item => ({ tipo: 'sugestao', s }))),
    ]);
    return { contagem, itens };
  }, [aba]);

  // Volta do detalhe ou do editor de versão com a fila atualizada.
  const primeira = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (primeira.current) {
        primeira.current = false;
        return;
      }
      void recarregar();
    }, [recarregar]),
  );

  const sair = async () => {
    await sairAdmin().catch(() => {});
    router.back();
  };

  const rotulo = (id: Aba, nome: string) => {
    const n = id === 'pendente' ? dados?.contagem.pendentes : id === 'escondida' ? dados?.contagem.escondidas : 0;
    return n ? `${nome} (${n})` : nome;
  };

  const cabecalho = (
    <TituloLista titulo={t.mod}>
      <View style={styles.abas} accessibilityRole="tablist">
        {ABAS.map((id) => (
          <Filtro key={id} rotulo={rotulo(id, t[id])} ativo={aba === id} onPress={() => setAba(id)} />
        ))}
      </View>
    </TituloLista>
  );

  return (
    <TelaAjustes
      titulo={t.mod}
      voltar={t.comunidade}
      aviso={aviso}
      direita={
        <Pressable onPress={sair} accessibilityRole="button" accessibilityLabel={t.sairMod} hitSlop={8}>
          <Texto estilo="Texto/Botões e rótulos" cor={cores.text.link}>
            {t.sair}
          </Texto>
        </Pressable>
      }
      rodape={aba === 'versoes' ? <Botao rotulo={t.novaVersao} onPress={() => router.push('/ajustes/moderacao/versao')} /> : undefined}
      lista={
        <FlatList
          data={carregando || erro ? [] : (dados?.itens ?? [])}
          keyExtractor={(i) => (i.tipo === 'sugestao' ? i.s.id : i.v.id)}
          contentContainerStyle={estilosLista.conteudo}
          ItemSeparatorComponent={Divisoria}
          ListHeaderComponent={cabecalho}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={cores.tinta.primary.default} />}
          renderItem={({ item }) =>
            item.tipo === 'sugestao' ? (
              <CardSugestao
                sugestao={item.s}
                extra={item.s.denuncias ? `${item.s.denuncias} ${item.s.denuncias === 1 ? t.denuncia : t.denuncias}` : undefined}
                onAbrir={() => router.push({ pathname: '/ajustes/moderacao/[id]', params: { id: item.s.id } })}
                onMudar={(m) =>
                  setDados((d) =>
                    d && { ...d, itens: d.itens.map((i) => (i.tipo === 'sugestao' && i.s.id === item.s.id ? { ...i, s: { ...i.s, ...m } } : i)) },
                  )
                }
                onErro={mostrarAviso}
              />
            ) : (
              <LinhaVersao versao={item.v} />
            )
          }
          ListEmptyComponent={
            carregando ? (
              <Carregando rotulo={t.carregandoFila} />
            ) : erro ? (
              <FalhaNuvem erro={erro} onTentar={tentarDeNovo} />
            ) : aba === 'versoes' ? (
              <Vazio titulo={t.nenhumaVersao} descricao={t.primeiraNota} />
            ) : (
              <Vazio titulo={aba === 'pendente' ? t.filaVazia : t.nada} descricao={aba === 'pendente' ? t.nenhumaPendente : undefined} />
            )
          }
        />
      }
    />
  );
}

function LinhaVersao({ versao }: { versao: Versao }) {
  const { idioma } = useIdioma();
  const t = moderacaoMensagens[idioma];
  const { cores } = useTema();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/ajustes/moderacao/versao', params: { id: versao.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${t.versao} ${versao.versao}, ${versao.publicada ? t.publicado : t.rascunho}`}
      style={({ pressed }) => [styles.versao, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.flex}>
        <Texto estilo="Títulos/Pequeno">{`${t.versao} ${versao.versao}`}</Texto>
        <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
          {`${dataLonga(versao.data, idioma)} · ${versao.itens.length} ${versao.itens.length === 1 ? t.item : t.itens}`}
        </Texto>
      </View>
      <Chip rotulo={versao.publicada ? t.publicado : t.rascunho} cor={versao.publicada ? cores.feedback.success : cores.icon.secondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  abas: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  versao: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingVertical: space[16] },
  flex: { flex: 1, gap: space[4] },
});
