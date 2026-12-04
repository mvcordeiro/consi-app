import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, LayoutAnimation, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, CabecalhoAba, Filtro, Folha, Icone, ItemFolha, Texto, useAviso, useEspacoBarra } from '@/components';
import { Aparecer } from '@/components/animacao';
import { FundoGranulado } from '@/components/fundo/FundoGranulado';
import { CamadasDeVidro, suportaDesfoqueAndroid } from '@/components/Vidro';
import {
  AbasHobbies,
  ALTURA_CARD_SUGESTAO,
  CardAtividade,
  IconeHobby,
  irPara,
  PilhaSugestoes,
  useAcoesAtividade,
  type Decisao,
} from '@/components/hobbies';
import { hobbyInfo, type Atividade, type HobbyId } from '@/data/catalogo';
import { useHobbies } from '@/data/hobbiesEstado';
import { useIdioma } from '@/i18n';
import { borderWidth, radius, space, useTema } from '@/theme';

const MARGEM = space[24];
/** Quantas atividades em andamento aparecem por hobby antes do "Ver tudo". */
const NA_ABA = 3;

/**
 * Hobbies (Figma 671:5292). "Para você" é uma pilha de sugestões com filtro por hobby e a
 * interação de arrastar da seção 671:5840; os filtros terminam em "+ Novo hobby" e
 * "Sugerir atividade +". "Suas atividades" lista o que a pessoa aceitou ou criou, com o mesmo
 * gesto (esquerda apaga, direita finaliza). O "+" pergunta se é uma atividade ou um hobby novo;
 * o "•••" abre "Seus hobbies", onde dá para remover cada hobby.
 * Telas secundárias em src/app/hobby/.
 */
export default function Hobbies() {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  const { top } = useSafeAreaInsets();
  const espacoBarra = useEspacoBarra();
  const h = useHobbies();
  const [aviso, mostrarAviso] = useAviso();
  const acoes = useAcoesAtividade({
    aoApagar: () => mostrarAviso(t('hobbies.apagada')),
    aoAgendar: (r) => mostrarAviso(r ? t('hobbies.lembretePara', { data: r }) : t('hobbies.lembreteRemovido')),
  });
  const [arrastando, setArrastando] = useState(false);
  // null = "Todos": sugestões de todos os hobbies da pessoa, intercaladas (o filtro padrão).
  const [filtro, setFiltro] = useState<HobbyId | null>(null);
  // null = "Todas": as atividades de todos os hobbies (a aba padrão).
  const [aba, setAba] = useState<HobbyId | null>(null);

  // Vindo da pausa ("Quero explorar esse hobby"), abre no hobby escolhido na roda.
  const { hobby: doParametro, de } = useLocalSearchParams<{ hobby?: HobbyId; de?: string }>();
  // Aberta por cima da pausa (issue #33): o voltar do sistema volta para a pausa, não para a Home.
  useFocusEffect(
    useCallback(() => {
      if (de !== 'pausa') return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!router.canGoBack()) return false;
        router.back();
        return true;
      });
      return () => sub.remove();
    }, [de]),
  );
  const [ultimoParametro, setUltimoParametro] = useState<HobbyId | undefined>(undefined);
  if (doParametro !== ultimoParametro) {
    setUltimoParametro(doParametro);
    if (doParametro) {
      setFiltro(doParametro);
      setAba(doParametro);
    }
  }

  // Vindo do widget "Para você" ("Não agora"): tira aquela sugestão da pilha, uma vez.
  const { ignorar: paraIgnorar } = useLocalSearchParams<{ ignorar?: string }>();
  const ignorouDoWidget = useRef<string | null>(null);
  const { carregado, item, ignorar } = h;
  useEffect(() => {
    if (!carregado || !paraIgnorar || ignorouDoWidget.current === paraIgnorar) return;
    ignorouDoWidget.current = paraIgnorar;
    const sugestao = item(paraIgnorar);
    if (sugestao?.tipo === 'catalogo') ignorar(sugestao.a);
  }, [carregado, paraIgnorar, item, ignorar]);

  // Os hobbies podem ter mudado no onboarding ou na tela de edição.
  const { sincronizarOnboarding } = h;
  useFocusEffect(useCallback(() => sincronizarOnboarding(), [sincronizarOnboarding]));

  const hobbyFiltro = filtro && h.hobbies.includes(filtro) ? filtro : null;
  const hobbyAba = aba && h.hobbies.includes(aba) ? aba : null;

  // "Todos": uma de cada hobby por vez, para a pilha não começar com 20 de um hobby só.
  const pilha = hobbyFiltro ? h.pilha(hobbyFiltro) : intercalar(h.hobbies.map((hb) => h.pilha(hb)));
  const podeRever = hobbyFiltro ? h.temIgnoradas(hobbyFiltro) : h.hobbies.some((hb) => h.temIgnoradas(hb));
  const reverIgnoradas = () =>
    hobbyFiltro ? h.reverIgnoradas(hobbyFiltro) : h.hobbies.forEach((hb) => h.reverIgnoradas(hb));
  const sugerir = () => irPara.criar('comunidade', hobbyFiltro ?? undefined);
  const naAba = h.atividades.filter((a) => (!hobbyAba || a.hobby === hobbyAba) && a.status === 'andamento');

  const decidir = (s: Atividade, d: Decisao) => {
    if (d === 'ignorar') {
      h.ignorar(s);
      return;
    }
    h.aceitar(s);
    // Em "Todas" a atividade já aparece; numa aba de hobby, vai para a aba dela.
    setAba((atual) => (atual ? s.hobby : atual));
    mostrarAviso(t('hobbies.adicionada', { hobby: hobbyInfo(s.hobby, idioma).nome }));
  };

  const apagarArrastando = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    h.apagar(id);
    mostrarAviso(t('hobbies.apagada'), {
      rotulo: t('hobbies.desfazer'),
      onPress: () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        h.desfazerApagar();
      },
    });
  };

  // "+" de Suas atividades: pergunta antes se é uma atividade nova ou um hobby novo.
  const [adicionar, setAdicionar] = useState(false);
  const depoisDaFolha = (fn: () => void) => {
    setAdicionar(false);
    // espera a folha descer antes de abrir a próxima tela
    setTimeout(fn, 220);
  };

  if (!h.carregado) return null;

  return (
    <CamadasDeVidro fundo={<FundoGranulado contexto="hobbies" capturavel={suportaDesfoqueAndroid} />}>
      <ScrollView
        scrollEnabled={!arrastando}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.conteudo, { paddingTop: top, paddingBottom: espacoBarra + space[64] }]}
      >
        <CabecalhoAba />

        {/* Título e filtros ficam acima da pilha: o card que sai sobe por trás deles. */}
        <View style={styles.acima}>
          <Aparecer atraso={100}>
            <Texto estilo="Títulos/Grande">{t('hobbies.paraVoce')}</Texto>
          </Aparecer>
          <Aparecer atraso={200}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.sangria}
              contentContainerStyle={styles.filtros}
            >
              <Filtro
                rotulo={t('hobbies.todos')}
                ativo={!hobbyFiltro}
                onPress={() => setFiltro(null)}
                icone={(cor) => <Icone nome="blocos" tamanho={16} cor={cor} />}
              />
              {h.hobbies.map((hb) => (
                <Filtro
                  key={hb}
                  rotulo={hobbyInfo(hb, idioma).nome}
                  ativo={hb === hobbyFiltro}
                  onPress={() => setFiltro(hb)}
                  icone={(cor) => <IconeHobby hobby={hb} caixa={16} cor={cor} />}
                />
              ))}
              {/* Sempre a última etiqueta; tracejada por ser uma ação, não um filtro */}
              <Filtro
                rotulo={t('hobbies.sugerirAtividade')}
                tracejado
                onPress={sugerir}
                iconeDireita={(cor) => <Icone nome="adicionar" tamanho={16} cor={cor} />}
              />
            </ScrollView>
          </Aparecer>
        </View>

        <Aparecer atraso={300} key={hobbyFiltro ?? 'todos'} style={styles.pilha}>
          <PilhaSugestoes
            sugestoes={pilha}
            margem={MARGEM}
            totalComentarios={h.totalComentarios}
            onDecidir={decidir}
            onConversa={(s) => irPara.conversa(s.id)}
            onMais={(s) => irPara.detalhe(s.id)}
            onArrastando={setArrastando}
            vazio={
              <PilhaVazia
                hobby={hobbyFiltro}
                podeRever={podeRever}
                onRever={reverIgnoradas}
                onSugerir={sugerir}
              />
            }
          />
          {pilha.length ? (
            <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary} style={styles.dica}>
              {t('hobbies.arrastarSugestao')}
            </Texto>
          ) : null}
        </Aparecer>

        <View style={styles.atividades}>
          <View style={styles.tituloLinha}>
            <Texto estilo="Títulos/Grande" style={styles.flex}>
              {t('hobbies.suasAtividades')}
            </Texto>
            <Pressable
              onPress={() => setAdicionar(true)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('hobbies.adicionarAtividadeOuHobby')}
              style={styles.botaoIcone}
            >
              <Icone nome="adicionar" />
            </Pressable>
            <Pressable
              onPress={irPara.editar}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('hobbies.gerenciar')}
              style={styles.botaoIcone}
            >
              <Icone nome="menu-horizontal" />
            </Pressable>
          </View>

          <AbasHobbies hobbies={h.hobbies} ativo={hobbyAba} onEscolher={setAba} margem={MARGEM} />

          <View style={styles.lista}>
            {naAba.length ? (
              naAba.slice(0, NA_ABA).map((a, i) => (
                <Aparecer key={a.id} atraso={i * 80}>
                  <CardAtividade
                    atividade={a}
                    margem={MARGEM}
                    onArrastando={setArrastando}
                    onAbrir={() => irPara.detalhe(a.id)}
                    onMenu={() => acoes.abrirMenu(a)}
                    onAgenda={() => acoes.abrirAgenda(a)}
                    onApagar={() => acoes.confirmarApagar(a)}
                    onArrastarApagar={() => apagarArrastando(a.id)}
                    onAtualizacoes={() => irPara.atualizacoes(a.id)}
                    onFinalizar={() => irPara.finalizar(a.id)}
                  />
                </Aparecer>
              ))
            ) : (
              <AbaVazia hobby={hobbyAba} onCriar={() => irPara.criar('privada', hobbyAba ?? undefined)} />
            )}
            {naAba.length ? (
              <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary} style={styles.centro}>
                {t('hobbies.arrastarAtividade')}
              </Texto>
            ) : null}
          </View>

          <Botao rotulo={t('hobbies.verTudo')} corRotulo={cores.text['on-primary']} onPress={() => irPara.atividades(hobbyAba ?? undefined)} />
        </View>
      </ScrollView>
      {acoes.folhas}

      {/* "+" de Suas atividades: atividade nova (no hobby da aba) ou hobby novo */}
      <Folha visivel={adicionar} onFechar={() => setAdicionar(false)} titulo={t('hobbies.oQueAdicionar')}>
        <View>
          <ItemFolha
            rotulo={hobbyAba ? t('hobbies.novaAtividadeDe', { hobby: hobbyInfo(hobbyAba, idioma).nome }) : t('hobbies.novaAtividade')}
            icone={(cor) => <Icone nome="lista-tarefas" cor={cor} />}
            onPress={() => depoisDaFolha(() => irPara.criar('privada', hobbyAba ?? undefined))}
          />
          <ItemFolha
            rotulo={t('hobbies.novo')}
            icone={(cor) => <Icone nome="lampada" cor={cor} />}
            onPress={() => depoisDaFolha(irPara.novoHobby)}
          />
        </View>
      </Folha>

      {aviso}
    </CamadasDeVidro>
  );
}

/** Intercala as listas: a primeira de cada, depois a segunda de cada… */
function intercalar<T>(listas: T[][]): T[] {
  const saida: T[] = [];
  const maior = Math.max(0, ...listas.map((l) => l.length));
  for (let i = 0; i < maior; i++) for (const l of listas) if (l[i]) saida.push(l[i]);
  return saida;
}

/**
 * Fim da pilha (sem design no Figma): mesmo tamanho do card, em bg/sunken com borda border/focus.
 * Em "Todos" (`hobby` null), fala de todos os hobbies. Sempre dá para sugerir uma atividade;
 * se a pessoa ignorou alguma, também dá para revê-las.
 */
function PilhaVazia({
  hobby,
  podeRever,
  onRever,
  onSugerir,
}: {
  hobby: HobbyId | null;
  podeRever: boolean;
  onRever: () => void;
  onSugerir: () => void;
}) {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  const nome = hobby ? hobbyInfo(hobby, idioma).nome : null;
  const descricao = podeRever
    ? (nome ? t('hobbies.viuTodasDe', { hobby: nome }) : t('hobbies.viuTodas'))
    : (nome ? t('hobbies.primeiraSugestaoDe', { hobby: nome }) : t('hobbies.primeiraSugestao'));
  return (
    <View style={[styles.vazio, { backgroundColor: cores.vidro.suave, borderColor: cores.vidro.borda }]}>
      {hobby ? <IconeHobby hobby={hobby} caixa={32} /> : <Icone nome="blocos" tamanho={32} />}
      <View style={styles.vazioTextos}>
        <Texto estilo="Títulos/Médio" style={styles.centro}>
          {t(podeRever ? 'hobbies.porHoje' : 'hobbies.semSugestoes')}
        </Texto>
        <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} style={styles.centro}>
          {descricao}
        </Texto>
      </View>
      <View style={styles.botoesVazio}>
        {podeRever ? <Botao rotulo={t('hobbies.reverIgnoradas')} estilo="secundario" onPress={onRever} /> : null}
        <Botao
          rotulo={t('hobbies.sugerirAtividade')}
          estilo="secundario"
          icone={(cor) => <Icone nome="adicionar" tamanho={16} cor={cor} />}
          onPress={onSugerir}
        />
      </View>
    </View>
  );
}

function AbaVazia({ hobby, onCriar }: { hobby: HobbyId | null; onCriar: () => void }) {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  return (
    <Pressable onPress={onCriar} accessibilityRole="button" style={[styles.abaVazia, { borderColor: cores.vidro.borda, backgroundColor: cores.vidro.suave }]}>
      <Icone nome="adicionar" />
      <Texto estilo="Títulos/Pequeno" style={styles.centro}>
        {hobby ? t('hobbies.semAtividadesDe', { hobby: hobbyInfo(hobby, idioma).nome }) : t('hobbies.semAtividades')}
      </Texto>
      <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} style={styles.centro}>
        {t('hobbies.aceiteOuCrie')}
      </Texto>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  conteudo: { paddingHorizontal: MARGEM },
  acima: { zIndex: 2, marginTop: space[24], gap: space[12] },
  sangria: { marginHorizontal: -MARGEM },
  filtros: { paddingHorizontal: MARGEM, gap: space[12] },
  pilha: { zIndex: 1, marginTop: space[24] },
  dica: { textAlign: 'center', marginTop: space[24] },
  atividades: { marginTop: space[64], gap: space[24] },
  tituloLinha: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  botaoIcone: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  lista: { gap: space[24], marginBottom: space[12] },
  botoes: { gap: space[12] },
  centro: { textAlign: 'center' },
  vazio: {
    height: ALTURA_CARD_SUGESTAO,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[20],
    padding: space[24],
    borderRadius: radius.card,
    borderWidth: borderWidth.thin,
  },
  vazioTextos: { gap: space[8], alignItems: 'center' },
  botoesVazio: { alignSelf: 'stretch', gap: space[8] },
  abaVazia: {
    alignItems: 'center',
    gap: space[8],
    padding: space[24],
    borderRadius: radius.card,
    borderWidth: borderWidth.thin,
    borderStyle: 'dashed',
  },
});
