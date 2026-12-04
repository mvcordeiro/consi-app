import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Alternancia, Botao, CampoTexto, Filtro, Folha, Texto, useAviso } from '@/components';
import { Carregando, FalhaNuvem, mensagemErro, TelaAjustes, useCarregar } from '@/components/comunidade';
import { apagarVersao, criarVersao, editarVersao, listarVersoes } from '@/data/nuvem/moderacao';
import type { ItemVersao, TipoItemVersao, Versao } from '@/data/nuvem/tipos';
import { useIdioma } from '@/i18n';
import { moderacaoMensagens } from '@/i18n/moderacao';
import { space, useTema } from '@/theme';

const TIPOS: TipoItemVersao[] = ['novo', 'melhoria', 'correcao'];
const hoje = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const DATA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Criar ou editar uma nota de versão (changelog). Sem `id`, cria. Itens por tipo (Novo, Melhorias,
 * Correções); só aparece em Novidades depois de "Publicada" ligada. Rascunhos ficam só aqui.
 */
export default function EditarVersao() {
  const { idioma } = useIdioma();
  const t = moderacaoMensagens[idioma];
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { dados, erro, carregando, tentarDeNovo } = useCarregar(
    async () => (id ? ((await listarVersoes()).find((v) => v.id === id) ?? null) : null),
    [id],
  );

  if (id && carregando) return <TelaAjustes titulo={t.versao} voltar={t.mod}><Carregando /></TelaAjustes>;
  if (id && erro) return <TelaAjustes titulo={t.versao} voltar={t.mod}><FalhaNuvem erro={erro} onTentar={tentarDeNovo} /></TelaAjustes>;
  return <Formulario key={dados?.id ?? 'nova'} inicial={dados} />;
}

function Formulario({ inicial }: { inicial: Versao | null }) {
  const { idioma } = useIdioma();
  const t = moderacaoMensagens[idioma];
  const { cores } = useTema();
  const [aviso, mostrarAviso] = useAviso({ comBarra: false });
  const [versao, setVersao] = useState(inicial?.versao ?? '');
  const [titulo, setTitulo] = useState(inicial?.titulo ?? '');
  const [data, setData] = useState(inicial?.data ?? hoje());
  const [itens, setItens] = useState<ItemVersao[]>(inicial?.itens.length ? inicial.itens : [{ tipo: 'novo', texto: '' }]);
  const [publicada, setPublicada] = useState(inicial?.publicada ?? false);
  const [ocupado, setOcupado] = useState(false);
  const [confirmarApagar, setConfirmarApagar] = useState(false);

  const itensValidos = itens.map((i) => ({ ...i, texto: i.texto.trim() })).filter((i) => i.texto);
  const valido = versao.trim().length > 0 && DATA_VALIDA.test(data) && itensValidos.length > 0;

  const mudarItem = (i: number, mudanca: Partial<ItemVersao>) => setItens((l) => l.map((x, j) => (j === i ? { ...x, ...mudanca } : x)));

  const salvar = async () => {
    if (!valido || ocupado) return;
    setOcupado(true);
    try {
      const dados = { versao, titulo: titulo || null, data, itens: itensValidos, publicada };
      if (inicial) await editarVersao(inicial.id, dados);
      else await criarVersao(dados);
      router.back();
    } catch (e) {
      mostrarAviso(mensagemErro(e, idioma));
      setOcupado(false);
    }
  };

  const apagar = async () => {
    if (!inicial) return;
    setOcupado(true);
    try {
      await apagarVersao(inicial.id);
      router.back();
    } catch (e) {
      mostrarAviso(mensagemErro(e, idioma));
      setOcupado(false);
    }
  };

  return (
    <TelaAjustes
      titulo={inicial ? `${t.versao} ${inicial.versao}` : t.novaVersao}
      voltar={t.mod}
      aviso={aviso}
      rodape={<Botao rotulo={ocupado ? t.salvando : t.salvar} onPress={salvar} estado={valido && !ocupado ? 'normal' : 'desabilitado'} disabled={!valido || ocupado} />}
    >
      <View style={styles.linha}>
        <View style={styles.flex}>
          <CampoTexto titulo={t.versao} value={versao} onChangeText={setVersao} placeholder="1.1.0" acessibilidade={t.numeroVersao} />
        </View>
        <View style={styles.flex}>
          <CampoTexto
            titulo={t.data}
            value={data}
            onChangeText={setData}
            placeholder={t.dataFormato}
            maxLength={10}
            acessibilidade={t.dataAcessivel}
            erro={DATA_VALIDA.test(data) ? undefined : t.dataErro}
          />
        </View>
      </View>
      <CampoTexto titulo={t.tituloOpcional} value={titulo} onChangeText={setTitulo} placeholder={t.tituloExemplo} acessibilidade={t.tituloVersao} />

      <View style={[styles.bloco, { borderTopColor: cores.border.subtle }]}>
        <Texto estilo="Títulos/Pequeno">{t.mudou}</Texto>
        {itens.map((item, i) => (
          <View key={i} style={[styles.item, { borderColor: cores.border.subtle }]}>
            <View style={styles.opcoes}>
              {TIPOS.map((t) => (
                <Filtro key={t} rotulo={moderacaoMensagens[idioma][t]} ativo={item.tipo === t} onPress={() => mudarItem(i, { tipo: t })} />
              ))}
            </View>
            <CampoTexto value={item.texto} onChangeText={(texto) => mudarItem(i, { texto })} placeholder={t.itemExemplo} multiline acessibilidade={`${t.item} ${i + 1}`} />
            {itens.length > 1 ? (
              <Pressable onPress={() => setItens((l) => l.filter((_, j) => j !== i))} accessibilityRole="button" accessibilityLabel={`${t.removerItem} ${i + 1}`} hitSlop={8}>
                <Texto estilo="Texto/Botões e rótulos" cor={cores.feedback.error}>
                  {t.remover}
                </Texto>
              </Pressable>
            ) : null}
          </View>
        ))}
        <Botao rotulo={t.adicionarItem} estilo="secundario" onPress={() => setItens((l) => [...l, { tipo: 'novo', texto: '' }])} />
      </View>

      <View style={[styles.bloco, styles.linha, { borderTopColor: cores.border.subtle }]}>
        <View style={styles.flex}>
          <Texto estilo="Títulos/Pequeno">{t.publicado}</Texto>
          <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
            {t.publicadaDescricao}
          </Texto>
        </View>
        <Alternancia rotulo={t.publicado} ligado={publicada} onMudar={setPublicada} />
      </View>

      {inicial ? <Botao rotulo={t.apagarVersao} estilo="secundario" onPress={() => setConfirmarApagar(true)} /> : null}

      <Folha visivel={confirmarApagar} onFechar={() => setConfirmarApagar(false)} titulo={t.apagarVersaoPergunta} descricao={t.apagarVersaoDescricao}>
        <Botao rotulo={t.apagar} onPress={apagar} estado={ocupado ? 'desabilitado' : 'normal'} disabled={ocupado} />
        <Botao rotulo={t.cancelar} estilo="secundario" onPress={() => setConfirmarApagar(false)} />
      </Folha>
    </TelaAjustes>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  flex: { flex: 1, gap: space[4] },
  bloco: { gap: space[12], paddingTop: space[16] },
  item: { gap: space[8], paddingTop: space[12] },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
});
