import * as Clipboard from 'expo-clipboard';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View, type HostInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

import { Avatar, Botao, CabecalhoVoltar, Icone, Texto, useAviso } from '@/components';
import { FundoGranulado } from '@/components/fundo/FundoGranulado';
import { Aparecer } from '@/components/animacao';
import { IconeHobby } from '@/components/hobbies';
import { vibrar } from '@/components/hobbies/Arraste';
import { textosAtividades } from '@/components/hobbies/textosAtividades';
import { Marca } from '@/components/marca/Marca';
import { useHobbies } from '@/data/hobbiesEstado';
import { useAutorExibido } from '@/data/perfil';
import { useIdioma } from '@/i18n';
import { borderWidth, inset, radius, space, useTema } from '@/theme';

/**
 * Compartilhar atividade (menu "•••" → Compartilhar). Página avulsa com um cartão que explica a
 * atividade (autor, ícone do hobby, título e resumo) com a marca do Consi embaixo.
 * O cartão vira imagem (react-native-view-shot) para copiar ou baixar.
 */
export default function Compartilhar() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const textos = textosAtividades[idioma];
  const { id } = useLocalSearchParams<{ id?: string }>();
  const h = useHobbies();
  const exibir = useAutorExibido();
  const cartao = useRef<HostInstance>(null);
  const [aviso, mostrarAviso] = useAviso({ comBarra: false });
  const [ocupado, setOcupado] = useState<'copiar' | 'baixar' | 'enviar' | null>(null);

  const item = h.item(id);
  if (!item) return null;
  const { a } = item;
  const autor = a.permissoes.mostrarAutor ? exibir(a.autor) : null;

  const capturar = (result: 'base64' | 'tmpfile' | 'data-uri') =>
    captureRef(cartao, { format: 'png', quality: 1, result });

  const copiar = async () => {
    setOcupado('copiar');
    try {
      const base64 = await capturar('base64');
      await Clipboard.setImageAsync(base64);
      vibrar('sucesso');
      mostrarAviso(textos.copiada);
    } catch {
      mostrarAviso(textos.erroCopiar);
    } finally {
      setOcupado(null);
    }
  };

  const baixar = async () => {
    setOcupado('baixar');
    try {
      if (Platform.OS === 'web') {
        const uri = await capturar('data-uri');
        const link = document.createElement('a');
        link.href = uri;
        link.download = `consi-${a.id}.png`;
        link.click();
      } else {
        const permissao = await requestPermissionsAsync(true);
        if (!permissao.granted) {
          mostrarAviso(textos.permissao);
          return;
        }
        await Asset.create(await capturar('tmpfile'));
      }
      vibrar('sucesso');
      mostrarAviso(textos.salva);
    } catch {
      mostrarAviso(textos.erroSalvar);
    } finally {
      setOcupado(null);
    }
  };

  const enviar = async () => {
    setOcupado('enviar');
    try {
      const uri = await capturar('tmpfile');
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'image/png' });
    } catch {
      mostrarAviso(textos.erroCompartilhar);
    } finally {
      setOcupado(null);
    }
  };

  return (
    <SafeAreaView style={[styles.tela, { backgroundColor: cores.bg.sunken }]} edges={['top', 'bottom', 'left', 'right']}>
      <FundoGranulado contexto="hobbies" />
      <View style={styles.margemTopo}>
        <CabecalhoVoltar rotulo={textos.compartilhar} />
      </View>
      <ScrollView contentContainerStyle={styles.conteudo} showsVerticalScrollIndicator={false}>
        <Aparecer escalaInicial={0.94} deslocamento={0} duracao={700}>
          {/* O que fica dentro deste View vira a imagem */}
          <View ref={cartao} collapsable={false} style={[styles.cartao, { backgroundColor: cores.bg.base }]}>
            <View style={[styles.corpo, { backgroundColor: cores.bg.raised }]}>
              {/* Prévia: autor e ícone do hobby no topo, título e descrição */}
              <View style={styles.topo}>
                {autor ? (
                  <View style={styles.autor}>
                    <Avatar tamanho={24} foto={autor.foto} iniciais={autor.iniciais} consi={autor.usuario === 'Consi'} />
                    <Texto estilo="Texto/Pequeno" numberOfLines={1} style={styles.flex}>
                      {autor.usuario}
                    </Texto>
                  </View>
                ) : (
                  <View style={styles.flex} />
                )}
                <IconeHobby hobby={a.hobby} icone={a.icone} caixa={24} />
              </View>
              <Texto estilo="Títulos/Médio">{a.titulo}</Texto>
              <Texto estilo="Texto/Médio" cor={cores.text.secondary}>
                {a.resumo}
              </Texto>
            </View>
            {/* Marca do Consi embaixo */}
            <View style={styles.marca}>
              <Marca />
              <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary} style={styles.direita}>
                {textos.assinatura}
              </Texto>
            </View>
          </View>
        </Aparecer>
      </ScrollView>
      <View style={styles.rodape}>
        <View style={styles.botoes}>
          <View style={styles.flex}>
            <Botao
              rotulo={ocupado === 'copiar' ? textos.copiando : textos.copiar}
              estilo="secundario"
              icone={(cor) => <Icone nome="area-transferencia" tamanho={20} cor={cor} />}
              disabled={!!ocupado}
              onPress={copiar}
            />
          </View>
          <View style={styles.flex}>
            <Botao
              rotulo={ocupado === 'baixar' ? textos.salvando : textos.baixar}
              corRotulo={cores.text['on-primary']}
              icone={(cor) => <Icone nome="baixar" tamanho={20} cor={cor} />}
              disabled={!!ocupado}
              onPress={baixar}
            />
          </View>
        </View>
        {Platform.OS !== 'web' ? (
          <Botao
            rotulo={textos.enviar}
            estilo="secundario"
            icone={(cor) => <Icone nome="compartilhar" tamanho={20} cor={cor} />}
            disabled={!!ocupado}
            onPress={enviar}
          />
        ) : null}
      </View>
      {aviso}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  margemTopo: { paddingHorizontal: inset.md },
  conteudo: { padding: inset.lg },
  cartao: { borderRadius: radius.sheet, padding: space[12], gap: space[16] },
  corpo: { borderRadius: radius.card, padding: inset.lg, gap: space[16] },
  topo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[12] },
  selo: { width: 56, height: 56, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  etiquetas: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  itens: { gap: space[8] },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: space[8] },
  numero: {
    width: 20,
    height: 20,
    borderRadius: radius.full,
    borderWidth: borderWidth.thin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  autor: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[8], minWidth: 0 },
  marca: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space[12],
    paddingBottom: space[8],
  },
  direita: { textAlign: 'right' },
  rodape: { gap: space[12], paddingHorizontal: inset.lg, paddingTop: space[12], paddingBottom: space[8] },
  botoes: { flexDirection: 'row', gap: space[12] },
});
