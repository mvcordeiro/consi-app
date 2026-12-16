import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ImagemLocal } from '@/components/ImagemLocal';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FundoGranulado } from '@/components/fundo/FundoGranulado';
import { Avatar, Botao, CabecalhoVoltar, Etiqueta, Icone, IconeDuracao, Texto, useAviso } from '@/components';
import { Aparecer } from '@/components/animacao';
import { Blocos } from '@/components/blocos';
import { ChevronDireita } from '@/components/home/assets';
import { IconeHobby, irPara, useAcoesAtividade } from '@/components/hobbies';
import { nivelDuracao } from '@/data/duracao';
import { hobbyInfo } from '@/data/catalogo';
import { emocaoPorId } from '@/data/emocoes';
import { nomeDaEmocaoNoIdioma } from '@/data/nomesEmocoesTextos';
import { dataCurta, useHobbies } from '@/data/hobbiesEstado';
import { useAutorExibido } from '@/data/perfil';
import { Atualizacoes } from '@/components/hobbies/Atualizacoes';
import { useIdioma } from '@/i18n';
import { hobbyDetalheMensagens } from '@/i18n/hobbyDetalhe';
import { borderWidth, inset, radius, space, useTema } from '@/theme';

/**
 * Detalhe de uma sugestão ou atividade (aberto pelo "mais" e por "Ver detalhes").
 * O conteúdo é em blocos (títulos, texto, listas, tarefas, imagens…), cada atividade com a
 * estrutura dela. Nas atividades da pessoa, as tarefas podem ser marcadas e, se ela criou ou o
 * autor permite remix, dá para editar. As ações do rodapé mudam conforme o estado.
 */
export default function Detalhe() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const m = hobbyDetalheMensagens[idioma];
  // `visao`: abre direto em "Suas atualizações" (botão do meio do card de Suas atividades).
  const { id, visao: visaoInicial } = useLocalSearchParams<{ id?: string; visao?: string }>();
  const h = useHobbies();
  const exibir = useAutorExibido();
  const [visao, setVisao] = useState<'atividade' | 'atualizacoes'>(visaoInicial === 'atualizacoes' ? 'atualizacoes' : 'atividade');
  const [aviso, mostrarAviso] = useAviso({ comBarra: false });
  const acoes = useAcoesAtividade({
    aoApagar: () => router.back(),
    aoAgendar: (r) => mostrarAviso(r ? `${m.lembretePara} ${r}` : m.lembreteRemovido),
  });

  const encontrado = h.item(id);
  // Uma sugestão já aceita mostra a versão da pessoa.
  const item = encontrado?.tipo === 'catalogo' ? (h.item(`a-${encontrado.a.id}`) ?? encontrado) : encontrado;
  if (!item || !id) {
    const carregando = !!id && !h.carregado;
    return (
      <SafeAreaView style={[styles.tela, { backgroundColor: cores.bg.base }]} edges={['top', 'bottom', 'left', 'right']}>
        <FundoGranulado contexto="hobbies" />
        <View style={styles.margem}>
          <CabecalhoVoltar
            rotulo={m.atividade}
            onVoltar={() => {
              if (router.canGoBack()) router.back();
              else router.replace('/(abas)/hobbies');
            }}
          />
        </View>
        <View style={styles.conteudo}>
          <Texto estilo="Texto/Médio" cor={cores.text.secondary} accessibilityLiveRegion="polite">
            {carregando ? m.carregandoAtividade : m.atividadeIndisponivel}
          </Texto>
        </View>
      </SafeAreaView>
    );
  }

  const { a } = item;
  const minha = item.minha;
  const naPilha = item.tipo === 'catalogo' && h.pilha(a.hobby).some((s) => s.id === a.id);
  const editavel = minha ? h.podeEditar(minha) : false;
  const emocao = minha?.emocao ? emocaoPorId(minha.emocao) : undefined;
  const autor = a.permissoes.mostrarAutor ? exibir(a.autor) : { usuario: m.comunidade, iniciais: '·' };
  const total = h.totalComentarios(a.id);
  const capa = a.capa;

  return (
    <SafeAreaView style={[styles.tela, { backgroundColor: cores.bg.base }]} edges={['top', 'bottom', 'left', 'right']}>
      <FundoGranulado contexto="hobbies" />
      <View style={styles.margem}>
        <CabecalhoVoltar
          rotulo={hobbyInfo(a.hobby, idioma).nome}
          direita={
            minha ? (
              <Pressable onPress={() => acoes.abrirMenu(minha)} hitSlop={8} accessibilityRole="button" accessibilityLabel={m.mais}>
                <Icone nome="menu-horizontal" />
              </Pressable>
            ) : (
              <Pressable onPress={() => irPara.compartilhar(a.id)} hitSlop={8} accessibilityRole="button" accessibilityLabel={m.compartilhar}>
                <Icone nome="compartilhar" />
              </Pressable>
            )
          }
        />
      </View>
      {minha ? (
        <View style={[styles.margem, styles.visoes]} accessibilityRole="tablist">
          {(
            [
              ['atividade', m.atividade],
              ['atualizacoes', m.atualizacoes],
            ] as const
          ).map(([v, rotulo]) => {
            const ativo = visao === v;
            return (
              <Pressable
                key={v}
                onPress={() => setVisao(v)}
                accessibilityRole="tab"
                accessibilityState={{ selected: ativo }}
                style={[
                  styles.aba,
                  { backgroundColor: ativo ? cores.bg.selected : 'transparent', borderColor: ativo ? cores.border.focus : cores.border.subtle },
                ]}
              >
                <Texto estilo="Texto/Botões e rótulos" cor={ativo ? cores.text.primary : cores.text.secondary}>
                  {rotulo}
                </Texto>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      {minha && visao === 'atualizacoes' ? (
        <ScrollView contentContainerStyle={styles.conteudo} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Atualizacoes atividadeId={minha.id} />
        </ScrollView>
      ) : (
      <ScrollView contentContainerStyle={styles.conteudo} showsVerticalScrollIndicator={false}>
        {capa ? (
          <Aparecer>
            <ImagemLocal
              source={typeof capa === 'string' ? { uri: capa } : capa}
              style={[styles.capa, { backgroundColor: cores.bg.raised }]}
              resizeMode="cover"
            />
          </Aparecer>
        ) : null}


        <Aparecer atraso={80} style={styles.bloco}>
          <Texto estilo="Títulos/Grande">{a.titulo}</Texto>
          {minha?.criadaPorMim ? null : (
            <View style={styles.autor}>
              <Avatar tamanho={24} foto={autor.foto} iniciais={autor.iniciais} consi={autor.usuario === 'Consi'} />
              <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} style={styles.flex}>
                {minha?.remixDe
                  ? `${m.remixSeu} ${minha.remixDe.usuario}`
                  : item.tipo === 'catalogo' && item.a.quando
                    ? `${m.sugerido} ${autor.usuario} · ${item.a.quando}`
                    : `${m.sugerido} ${autor.usuario}`}
              </Texto>
            </View>
          )}
        </Aparecer>

        <Aparecer atraso={160}>
          <Blocos blocos={a.conteudo} onAlternarTarefa={minha ? (bid) => h.alternarTarefa(minha.id, bid) : undefined} />
        </Aparecer>

        {minha?.status === 'concluida' ? (
          <Aparecer atraso={200} style={[styles.cartao, { backgroundColor: cores.bg.raised }]}>
            <Texto estilo="Títulos/Pequeno">
              {minha.concluidaEm ? `${m.concluiuEm} ${idioma === 'pt-BR' ? dataCurta(minha.concluidaEm) : new Date(minha.concluidaEm).toLocaleDateString(idioma)}` : m.concluiu}
            </Texto>
            {minha.emocao ? (
              <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
                {`${m.sentiu}: ${emocao ? nomeDaEmocaoNoIdioma(emocao, idioma) : ''}`}
              </Texto>
            ) : minha.sentimento ? (
              <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
                {`${m.sentiu}: ${m.sentimentos[minha.sentimento]}`}
              </Texto>
            ) : null}
            {minha.nota ? <Texto estilo="Texto/Médio">{`“${minha.nota}”`}</Texto> : null}
          </Aparecer>
        ) : null}

        <Aparecer atraso={240}>
          {a.permissoes.comentarios ? (
            <Pressable
              onPress={() => irPara.conversa(a.id)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.cartao,
                styles.linhaConversa,
                { backgroundColor: cores.bg.raised, borderColor: cores.vidro.borda, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Icone nome="conversa" />
              <View style={styles.flex}>
                <Texto estilo="Texto/Botões e rótulos">{m.conversa}</Texto>
                <Texto estilo="Legenda/Pequena" cor={cores.text.secondary}>
                  {`${total} ${total === 1 ? m.comentario : m.comentarios}`}
                </Texto>
              </View>
              <ChevronDireita width={12} height={12} corTraco={cores.text.tertiary} />
            </Pressable>
          ) : (
            <View style={[styles.cartao, styles.linhaConversa, { borderColor: cores.border.subtle }]}>
              <Icone nome="cadeado" cor={cores.text.tertiary} />
              <Texto estilo="Texto/Pequeno" cor={cores.text.tertiary} style={styles.flex}>
                {m.comentariosDesativados}
              </Texto>
            </View>
          )}
        </Aparecer>
        {/* Etiquetas no fim da página, em bg/raised para contrastar com o fundo. */}
        <Aparecer atraso={280} style={styles.etiquetas}>
          <Etiqueta
            fundo={cores.bg.raised}
            rotulo={hobbyInfo(a.hobby, idioma).nome}
            iconeNode={<IconeHobby hobby={a.hobby} icone={a.icone} caixa={16} cor={cores.text.primary} />}
          />
          <Etiqueta fundo={cores.bg.raised} rotulo={m.duracoes[nivelDuracao(a.minutos).id]} tom="info" iconeNode={<IconeDuracao minutos={a.minutos} />} />
          {minha?.lembrete && minha.status === 'andamento' ? (
            <Etiqueta fundo={cores.bg.raised} rotulo={minha.lembrete.rotulo} tom="info" iconeNode={<Icone nome="calendario" tamanho={16} />} />
          ) : null}
          {minha?.status === 'concluida' ? <Etiqueta fundo={cores.bg.raised} rotulo={m.concluida} tom="sucesso" /> : null}
          {a.permissoes.remix ? (
            <Etiqueta fundo={cores.bg.raised} rotulo={m.remixLiberado} iconeNode={<Icone nome="repetir" tamanho={16} />} />
          ) : null}
          {minha?.visibilidade === 'privada' && minha.criadaPorMim ? (
            <Etiqueta fundo={cores.bg.raised} rotulo={m.soVoce} iconeNode={<Icone nome="cadeado" tamanho={16} />} />
          ) : null}
        </Aparecer>
      </ScrollView>
      )}

      {visao === 'atualizacoes' && minha ? null : (
      <View style={[styles.rodape, { borderTopColor: cores.border.subtle }]}>
        {naPilha && item.tipo === 'catalogo' ? (
          <View style={styles.botoes}>
            <View style={styles.flex}>
              <Botao
                rotulo={m.ignorar}
                estilo="secundario"
                onPress={() => {
                  h.ignorar(item.a);
                  router.back();
                }}
              />
            </View>
            <View style={styles.flex}>
              <Botao
                rotulo={m.aceitar}
                corRotulo={cores.text['on-primary']}
                onPress={() => {
                  h.aceitar(item.a);
                  router.back();
                }}
              />
            </View>
          </View>
        ) : minha?.status === 'andamento' ? (
          <View style={styles.botoes}>
            {editavel ? (
              <Pressable
                onPress={() => irPara.editarAtividade(minha.id)}
                accessibilityRole="button"
                accessibilityLabel={minha.criadaPorMim ? m.editar : m.editarRemix}
                style={[styles.botaoIcone, { borderColor: cores.vidro.borda }]}
              >
                <Icone nome="lapis" />
              </Pressable>
            ) : null}
            <View style={styles.flex}>
              <Botao rotulo={m.apagar} estilo="secundario" estado="erro" onPress={() => acoes.confirmarApagar(minha)} />
            </View>
            <View style={styles.flex}>
              <Botao rotulo={m.finalizar} corRotulo={cores.text['on-primary']} onPress={() => irPara.finalizar(minha.id)} />
            </View>
          </View>
        ) : (
          <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} style={styles.centro}>
            {minha?.status === 'concluida' ? m.jaConcluida : m.jaDecidiu}
          </Texto>
        )}
        {minha && !editavel && minha.status === 'andamento' ? (
          <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary} style={styles.centro}>
            {m.semRemix}
          </Texto>
        ) : null}
      </View>
      )}
      {acoes.folhas}
      {aviso}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  margem: { paddingHorizontal: inset.md },
  visoes: { flexDirection: 'row', gap: space[8], paddingBottom: space[8] },
  aba: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, borderWidth: borderWidth.thin },
  conteudo: { padding: inset.lg, gap: space[32] },
  capa: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.card },
  etiquetas: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  bloco: { gap: space[16] },
  autor: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  flex: { flex: 1, minWidth: 0 },
  cartao: { gap: space[8], padding: inset.md, borderRadius: radius.card },
  linhaConversa: { flexDirection: 'row', alignItems: 'center', gap: space[12], borderWidth: borderWidth.thin },
  rodape: { gap: space[8], paddingHorizontal: inset.lg, paddingTop: space[16], paddingBottom: space[8], borderTopWidth: borderWidth.thin },
  botoes: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  botaoIcone: {
    width: 53,
    height: 53,
    borderRadius: radius.full,
    borderWidth: borderWidth.thin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centro: { textAlign: 'center', paddingVertical: space[8] },
});

