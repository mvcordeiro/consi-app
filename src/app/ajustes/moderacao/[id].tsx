import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Botao, CampoTexto, Filtro, Folha, Texto, useAviso } from '@/components';
import {
  Carregando,
  Chip,
  ChipModeracao,
  ChipStatus,
  FalhaNuvem,
  mensagemErro,
  ROTULOS_COMUNIDADE,
  quando,
  RespostaConsi,
  TelaAjustes,
  useCarregar,
  Vazio,
} from '@/components/comunidade';
import {
  apagar,
  aprovar,
  definirStatus,
  denunciasDe,
  editar,
  esconder,
  listarVersoes,
  mesclar,
  rejeitar,
  responder,
} from '@/data/nuvem/moderacao';
import { buscarParecidas, detalheSugestao } from '@/data/nuvem/sugestoes';
import {
  CATEGORIAS_SUGESTAO,
  LIMITES,
  STATUS_SUGESTAO,
  type CategoriaSugestao,
  type StatusSugestao,
  type Sugestao,
} from '@/data/nuvem/tipos';
import { useIdioma } from '@/i18n';
import { moderacaoMensagens } from '@/i18n/moderacao';
import { radius, space, useTema } from '@/theme';

type FolhaAberta = 'rejeitar' | 'editar' | 'versao' | 'mesclar' | 'apagar' | null;

/**
 * Moderar uma sugestão: aprovar ou rejeitar (com motivo, visto só pelo autor), esconder ou voltar
 * a publicar, editar o texto, mudar o status (ao marcar Lançada, escolher a versão do changelog),
 * escrever a resposta oficial, juntar com uma parecida e apagar spam. Mostra as denúncias.
 */
export default function ModerarSugestao() {
  const { idioma } = useIdioma();
  const t = moderacaoMensagens[idioma];
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cores } = useTema();
  const [aviso, mostrarAviso] = useAviso({ comBarra: false });
  const { dados, erro, carregando, tentarDeNovo, recarregar } = useCarregar(async () => {
    const [s, denuncias] = await Promise.all([detalheSugestao(id), denunciasDe(id)]);
    return s ? { s, denuncias } : null;
  }, [id]);
  const [folha, setFolha] = useState<FolhaAberta>(null);
  const [ocupado, setOcupado] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [resposta, setResposta] = useState<string | null>(null);

  const fazer = async (acao: () => Promise<unknown>, sucesso: string, depois?: () => void) => {
    setOcupado(true);
    try {
      await acao();
      setFolha(null);
      mostrarAviso(sucesso);
      if (depois) depois();
      else await recarregar();
    } catch (e) {
      mostrarAviso(mensagemErro(e, idioma));
    } finally {
      setOcupado(false);
    }
  };

  if (carregando) return <TelaAjustes voltar={t.mod}><Carregando /></TelaAjustes>;
  if (erro) return <TelaAjustes voltar={t.mod}><FalhaNuvem erro={erro} onTentar={tentarDeNovo} /></TelaAjustes>;
  if (!dados) return <TelaAjustes voltar={t.mod}><Vazio titulo={t.naoEncontrada} /></TelaAjustes>;

  const { s, denuncias } = dados;
  const textoResposta = resposta ?? s.resposta ?? '';
  const estado = ocupado ? 'desabilitado' : 'normal';

  const mudarStatus = (status: StatusSugestao) => {
    if (status === s.status) return;
    if (status === 'lancada') setFolha('versao');
    else void fazer(() => definirStatus(s.id, status), `Status: ${ROTULOS_COMUNIDADE[idioma].status[status]}.`);
  };

  return (
    <TelaAjustes voltar={t.mod} aviso={aviso}>
      {/* A sugestão, como a pessoa vê: título, chips e quando */}
      <View style={styles.cabecalho}>
        <Texto estilo="Títulos/Grande" accessibilityRole="header">
          {s.titulo}
        </Texto>
        <View style={styles.chips}>
          <ChipModeracao moderacao={s.moderacao} />
          <ChipStatus status={s.status} />
          {s.categoria ? <Chip rotulo={ROTULOS_COMUNIDADE[idioma].categoria[s.categoria]} /> : null}
        </View>
        <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
          {`${t.enviada} ${quando(s.criadaEm, idioma)} · ${s.pontos} ${Math.abs(s.pontos) === 1 ? t.ponto : t.pontos}${s.duplicadaDe ? ` · ${t.juntadaOutra}` : ''}`}
        </Texto>
      </View>
      {s.descricao ? <Texto cor={cores.text.secondary}>{s.descricao}</Texto> : null}

      {/* Decisão principal: um botão primário, o outro secundário, lado a lado */}
      <View style={styles.decisao}>
        {s.moderacao === 'pendente' ? (
          <>
            <View style={styles.flex}>
              <Botao rotulo={t.rejeitar} estilo="secundario" onPress={() => setFolha('rejeitar')} estado={estado} disabled={ocupado} />
            </View>
            <View style={styles.flex}>
              <Botao rotulo={t.aprovar} onPress={() => fazer(() => aprovar(s.id), t.publicadaSucesso)} estado={estado} disabled={ocupado} />
            </View>
          </>
        ) : s.moderacao === 'publicada' ? (
          <View style={styles.flex}>
            <Botao rotulo={t.esconder} estilo="secundario" onPress={() => fazer(() => esconder(s.id), t.escondidaSucesso)} estado={estado} disabled={ocupado} />
          </View>
        ) : (
          <View style={styles.flex}>
            <Botao rotulo={t.publicar} onPress={() => fazer(() => aprovar(s.id), t.publicadaSucesso)} estado={estado} disabled={ocupado} />
          </View>
        )}
      </View>

      {denuncias.length ? (
        <Secao titulo={`${t.denuncias} · ${denuncias.length}`}>
          {denuncias.map((d, i) => (
            <Texto key={i} estilo="Texto/Pequeno" cor={cores.text.secondary}>
              {`${d.motivo ?? t.semMotivo} · ${quando(d.criadaEm, idioma)}`}
            </Texto>
          ))}
        </Secao>
      ) : null}

      <Secao titulo="Status" descricao={t.statusDescricao}>
        <View style={styles.chips} accessibilityRole="radiogroup">
          {STATUS_SUGESTAO.map((st) => (
            <Filtro key={st} rotulo={ROTULOS_COMUNIDADE[idioma].status[st]} ativo={s.status === st} onPress={() => mudarStatus(st)} />
          ))}
        </View>
      </Secao>

      <Secao
        titulo={s.moderacao === 'rejeitada' ? t.motivoEnviou : t.respostaConsi}
        descricao={s.moderacao === 'rejeitada' ? t.motivoDescricao : t.respostaDescricao}
      >
        {/* Com resposta: só a mensagem e "Editar". Sem resposta (ou editando): o campo. */}
        {s.resposta && resposta === null ? (
          <>
            <RespostaConsi texto={s.resposta} titulo={s.moderacao === 'rejeitada' ? t.motivoRevisao : t.consiRespondeu} />
            <AcaoTexto rotulo={t.editarResposta} onPress={() => setResposta(s.resposta ?? '')} />
          </>
        ) : (
          <>
            <CampoTexto
              value={textoResposta}
              onChangeText={setResposta}
              multiline
              alturaMinima={88}
              maxLength={LIMITES.respostaMax}
              placeholder={t.respostaExemplo}
              acessibilidade={t.respostaConsi}
            />
            {resposta !== null && (resposta.trim() || s.resposta) ? (
              <View style={styles.decisao}>
                {s.resposta ? (
                  <View style={styles.flex}>
                    <Botao rotulo={t.cancelar} estilo="secundario" onPress={() => setResposta(null)} disabled={ocupado} />
                  </View>
                ) : null}
                <View style={styles.flex}>
                  <Botao
                    rotulo={resposta.trim() ? t.enviar : t.apagarResposta}
                    onPress={() =>
                      fazer(() => responder(s.id, resposta), resposta.trim() ? t.respostaEnviada : t.respostaApagada, () => {
                        setResposta(null);
                        void recarregar();
                      })
                    }
                    estado={estado}
                    disabled={ocupado}
                  />
                </View>
              </View>
            ) : null}
          </>
        )}
      </Secao>

      {/* Ações raras: texto simples, sem peso visual */}
      <Secao titulo={t.outrasAcoes}>
        <AcaoTexto rotulo={t.editarTexto} onPress={() => setFolha('editar')} />
        <AcaoTexto rotulo={t.juntar} onPress={() => setFolha('mesclar')} />
        <AcaoTexto rotulo={t.apagarDeVez} perigo onPress={() => setFolha('apagar')} />
      </Secao>

      <Folha visivel={folha === 'rejeitar'} onFechar={() => setFolha(null)} titulo={t.rejeitarPergunta} descricao={t.rejeitarDescricao}>
        <CampoTexto value={motivo} onChangeText={setMotivo} placeholder={t.motivoOpcional} maxLength={LIMITES.respostaMax} acessibilidade={t.motivo} />
        <Botao rotulo={t.rejeitar} onPress={() => fazer(() => rejeitar(s.id, motivo), t.rejeitadaSucesso)} estado={estado} disabled={ocupado} />
        <Botao rotulo={t.cancelar} estilo="secundario" onPress={() => setFolha(null)} />
      </Folha>

      <FolhaEditar visivel={folha === 'editar'} sugestao={s} onFechar={() => setFolha(null)} ocupado={ocupado} onSalvar={(c) => fazer(() => editar(s.id, c), t.textoSalvo)} />

      <FolhaVersao
        visivel={folha === 'versao'}
        onFechar={() => setFolha(null)}
        ocupado={ocupado}
        onEscolher={(versaoId) => fazer(() => definirStatus(s.id, 'lancada', versaoId), t.lancadaSucesso)}
      />

      <FolhaMesclar
        visivel={folha === 'mesclar'}
        sugestao={s}
        onFechar={() => setFolha(null)}
        ocupado={ocupado}
        onEscolher={(destino) => fazer(() => mesclar(s.id, destino.id), `${t.juntadaCom} "${destino.titulo}".`, () => router.back())}
      />

      <Folha visivel={folha === 'apagar'} onFechar={() => setFolha(null)} titulo={t.apagarPergunta} descricao={t.apagarDescricao}>
        <Botao rotulo={t.apagar} onPress={() => fazer(() => apagar(s.id), t.apagadaSucesso, () => router.back())} estado={estado} disabled={ocupado} />
        <Botao rotulo={t.cancelar} estilo="secundario" onPress={() => setFolha(null)} />
      </Folha>
    </TelaAjustes>
  );
}

/** Uma seção da moderação: divisória em cima, título, explicação curta e o conteúdo. */
function Secao({ titulo, descricao, children }: { titulo: string; descricao?: string; children: React.ReactNode }) {
  const { cores } = useTema();
  return (
    <View style={[styles.secao, { borderTopColor: cores.border.subtle }]}>
      <View style={styles.secaoTopo}>
        <Texto estilo="Títulos/Pequeno" accessibilityRole="header">
          {titulo}
        </Texto>
        {descricao ? (
          <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
            {descricao}
          </Texto>
        ) : null}
      </View>
      {children}
    </View>
  );
}

function AcaoTexto({ rotulo, onPress, perigo = false }: { rotulo: string; onPress: () => void; perigo?: boolean }) {
  const { cores } = useTema();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={4} style={({ pressed }) => [styles.acaoTexto, pressed && { opacity: 0.6 }]}>
      <Texto estilo="Texto/Botões e rótulos" cor={perigo ? cores.feedback.error : cores.text.primary} style={styles.flex}>
        {rotulo}
      </Texto>
      <Texto estilo="Texto/Botões e rótulos" cor={cores.icon.secondary}>
        ›
      </Texto>
    </Pressable>
  );
}

function FolhaEditar({
  visivel,
  sugestao,
  onFechar,
  onSalvar,
  ocupado,
}: {
  visivel: boolean;
  sugestao: Sugestao;
  onFechar: () => void;
  onSalvar: (c: { titulo: string; descricao: string | null; categoria: CategoriaSugestao | null }) => void;
  ocupado: boolean;
}) {
  const { idioma } = useIdioma();
  const t = moderacaoMensagens[idioma];
  const [titulo, setTitulo] = useState(sugestao.titulo);
  const [descricao, setDescricao] = useState(sugestao.descricao ?? '');
  const [categoria, setCategoria] = useState(sugestao.categoria);
  const valido = titulo.trim().length >= LIMITES.tituloMin;
  return (
    <Folha visivel={visivel} onFechar={onFechar} titulo={t.editarTexto} descricao={t.editarDescricao}>
      <CampoTexto titulo={t.titulo} value={titulo} onChangeText={setTitulo} maxLength={LIMITES.tituloMax} acessibilidade={t.titulo} />
      <CampoTexto titulo={t.detalhes} value={descricao} onChangeText={setDescricao} maxLength={LIMITES.descricaoMax} multiline alturaMinima={80} acessibilidade={t.detalhes} />
      <View style={styles.etiquetas}>
        {CATEGORIAS_SUGESTAO.map((c) => (
          <Filtro key={c} rotulo={ROTULOS_COMUNIDADE[idioma].categoria[c]} ativo={categoria === c} onPress={() => setCategoria(categoria === c ? null : c)} />
        ))}
      </View>
      <Botao
        rotulo={t.salvar}
        onPress={() => onSalvar({ titulo, descricao: descricao || null, categoria })}
        estado={valido && !ocupado ? 'normal' : 'desabilitado'}
        disabled={!valido || ocupado}
      />
    </Folha>
  );
}

function FolhaVersao({ visivel, onFechar, onEscolher, ocupado }: { visivel: boolean; onFechar: () => void; onEscolher: (id: string | null) => void; ocupado: boolean }) {
  const { idioma } = useIdioma();
  const t = moderacaoMensagens[idioma];
  const { cores } = useTema();
  const { dados, carregando } = useCarregar(() => (visivel ? listarVersoes() : Promise.resolve(null)), [visivel]);
  return (
    <Folha visivel={visivel} onFechar={onFechar} titulo={t.qualVersao} descricao={t.qualVersaoDescricao}>
      {carregando ? <Carregando /> : null}
      {dados?.map((v) => (
        <Pressable key={v.id} onPress={() => onEscolher(v.id)} disabled={ocupado} accessibilityRole="button" style={({ pressed }) => [styles.opcao, { borderColor: cores.border.subtle }, pressed && { opacity: 0.7 }]}>
          <Texto estilo="Texto/Botões e rótulos">{`${t.versao} ${v.versao}`}</Texto>
          <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
            {v.publicada ? t.publicado : t.rascunho}
          </Texto>
        </Pressable>
      ))}
      <Botao rotulo={t.semVersao} estilo="secundario" onPress={() => onEscolher(null)} disabled={ocupado} />
    </Folha>
  );
}

function FolhaMesclar({
  visivel,
  sugestao,
  onFechar,
  onEscolher,
  ocupado,
}: {
  visivel: boolean;
  sugestao: Sugestao;
  onFechar: () => void;
  onEscolher: (destino: Sugestao) => void;
  ocupado: boolean;
}) {
  const { idioma } = useIdioma();
  const t = moderacaoMensagens[idioma];
  const { cores } = useTema();
  const [busca, setBusca] = useState(sugestao.titulo);
  const { dados, carregando } = useCarregar(
    () => (visivel && busca.trim().length >= 3 ? buscarParecidas(busca, 6) : Promise.resolve([])),
    [visivel, busca],
  );
  const opcoes = (dados ?? []).filter((d) => d.id !== sugestao.id && d.moderacao === 'publicada');
  return (
    <Folha visivel={visivel} onFechar={onFechar} titulo={t.juntarQual} descricao={t.juntarDescricao}>
      <CampoTexto value={busca} onChangeText={setBusca} placeholder={t.buscarTitulo} acessibilidade={t.buscarSugestao} />
      {carregando ? <Carregando /> : null}
      {!carregando && !opcoes.length ? (
        <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
          {t.nenhumaParecida}
        </Texto>
      ) : null}
      {opcoes.map((o) => (
        <Pressable key={o.id} onPress={() => onEscolher(o)} disabled={ocupado} accessibilityRole="button" style={({ pressed }) => [styles.opcao, { borderColor: cores.border.subtle }, pressed && { opacity: 0.7 }]}>
          <Texto estilo="Texto/Botões e rótulos" numberOfLines={2} style={styles.flex}>
            {o.titulo}
          </Texto>
          <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
            {`${o.pontos} pts`}
          </Texto>
        </Pressable>
      ))}
    </Folha>
  );
}

const styles = StyleSheet.create({
  etiquetas: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  cabecalho: { gap: space[12] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  decisao: { flexDirection: 'row', gap: space[12], marginTop: space[8] },
  secao: { gap: space[16], paddingTop: space[24], marginTop: space[8] },
  secaoTopo: { gap: space[4] },
  acaoTexto: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: space[8], minHeight: 48, paddingHorizontal: space[12], borderWidth: 1, borderRadius: radius.md },
  flex: { flex: 1 },
});
