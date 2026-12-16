import { ProtegerDiario } from '@/components/diario/ProtegerDiario';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Alternancia, Botao, Filtro, Folha, Icone, Texto, useEspacoBarra } from '@/components';
import { Aparecer } from '@/components/animacao';
import { ChevronDireita, ChevronEsquerda } from '@/components/diario/assets';
import { useAvisoMomento } from '@/components/diario/AvisoMomento';
import { useAvisoPendente } from '@/components/diario/avisoPendente';
import { Constelacao } from '@/components/diario/Constelacao';
import { BuscaDiario, ComeceAEscrever, GrupoIndice, ItemIndice } from '@/components/diario/Indice';
import { AjustesLembreteDiario } from '@/components/diario/LembreteDiario';
import { Premo } from '@/components/diario/Premo';
import { FundoGranulado } from '@/components/fundo/FundoGranulado';
import { perguntaDeHoje, proximaPergunta, usePreferenciasDiario } from '@/data/diarioPreferencias';
import {
  apagarMomento,
  DIAS_SEMANA,
  diasAtras,
  MESES,
  momentoPorEm,
  nomeMes,
  restaurarMomento,
  tentarLerDeNovo,
  useFalhaLeitura,
  useMomentos,
  type Momento,
} from '@/data/momentos';
import { radius, space, useTema } from '@/theme';
import { useIdioma } from '@/i18n';
import { formatos } from '@/i18n/formatos';

/**
 * Aba Diário. Abre no Índice (Figma 752:6430 "Caderno · Índice · nova página · hoje no topo");
 * o botão de controles troca para a linha do tempo (760:5986 "Constelação · Semana").
 * Depois de guardar um momento, chega aqui com `guardado` e mostra "Sua linha do tempo"
 * (760:6257) com o momento novo destacado e o aviso com "Desfazer".
 */
export default function AbaDiario() {
  return (
    <ProtegerDiario>
      <Diario />
    </ProtegerDiario>
  );
}

function Diario() {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  const { width } = useWindowDimensions();
  const espacoBarra = useEspacoBarra();
  const momentos = useMomentos();
  const [prefs, mudarPrefs] = usePreferenciasDiario();
  const { guardado } = useLocalSearchParams<{ guardado?: string }>();
  // o aviso sobe acima do botão "Registrar emoção"
  const [aviso, mostrarAviso] = useAvisoMomento(70);

  const [opcoes, setOpcoes] = useState(false);
  const [mes, setMes] = useState(() => {
    const d = new Date();
    return { ano: d.getFullYear(), mes: d.getMonth() };
  });
  const [diasLinha, setDiasLinha] = useState(7);

  // Chegou de "Guardar momento": fica na visão escolhida (lista ou linha do tempo), com o
  // momento novo destacado e o aviso com desfazer. Cada momento guardado avisa uma vez só.
  const destaque = guardado ? Number(guardado) : null;
  const [avisado, setAvisado] = useState<number | null>(null);
  useEffect(() => {
    if (!destaque || destaque === avisado) return;
    const m = momentoPorEm(destaque);
    if (!m) return;
    const espera = setTimeout(() => {
      setAvisado(destaque);
      mostrarAviso(t('diario.guardado'), m, async () => {
        try {
          await apagarMomento(m.em);
          mostrarAviso(t('diario.desfeito'), m, () => {
            restaurarMomento(m).catch(() => mostrarAviso(t('diario.erroSalvar'), m));
          });
        } catch {
          mostrarAviso(t('diario.erroSalvar'), m);
        }
      });
    }, 300);
    return () => clearTimeout(espera);
  }, [destaque, avisado, mostrarAviso, t]);
  // voltando de uma entrada apagada na edição
  useAvisoPendente(useCallback((a) => mostrarAviso(a.titulo, a.momento, a.desfazer), [mostrarAviso]));

  const linhaDoTempo = prefs.visao === 'linha';
  const abrirDia = (chave: string) => router.push({ pathname: '/diario/dia', params: { data: chave } });
  const abrirNovo = (params: Record<string, string> = {}) => router.push({ pathname: '/diario/novo', params });
  // A "Página de hoje" com a pergunta do dia: no topo da lista e da linha do tempo.
  const pergunta = perguntaDeHoje(prefs, idioma);
  // Título e propósito explícitos: nos testes, nem todo mundo percebia que esta aba é o Diário.
  const paginaDeHoje = (
    <View style={styles.inicio}>
      <View style={styles.cabecalho}>
        <Texto estilo="Títulos/Grande" accessibilityRole="header">
          {t('diario.titulo')}
        </Texto>
        <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
          {t('diario.proposito')}
        </Texto>
      </View>
      <PaginaDeHoje
        pergunta={pergunta}
        onTrocarPergunta={() => mudarPrefs({ pergunta: proximaPergunta(prefs) })}
        onNovo={abrirNovo}
      />
    </View>
  );

  return (
    <SafeAreaView style={[styles.tela, { backgroundColor: cores.bg.base }]} edges={['top', 'left', 'right']}>
      <FundoGranulado contexto="diario" />
      {linhaDoTempo ? (
        <View style={styles.tela}>
          <View style={[styles.margem, styles.topo]}>
            <BuscaDiario onPress={() => router.push('/diario/busca')} onControles={() => setOpcoes(true)} />
          </View>
          <ScrollView contentContainerStyle={{ paddingBottom: espacoBarra + 160 }} showsVerticalScrollIndicator={false}>
            <View style={[styles.margem, styles.paginaLinha]}>{paginaDeHoje}</View>
            <Constelacao
              momentos={momentos}
              largura={width}
              dias={diasLinha}
              onAbrirDia={abrirDia}
              onMaisDias={diasLinha < 60 ? () => setDiasLinha((d) => d + 7) : undefined}
            />
          </ScrollView>
          <Esmaecer altura={257} cor={cores.bg.base} />
        </View>
      ) : (
        <Indice
          momentos={momentos}
          mes={mes}
          setMes={setMes}
          semTexto={prefs.semTexto}
          pagina={paginaDeHoje}
          onOpcoes={() => setOpcoes(true)}
          onAbrirMomento={(em) => router.push({ pathname: '/diario/momento', params: { em: String(em) } })}
        />
      )}

      {/* Registrar emoção (Figma 760:7248): Premo · Vazio e o rótulo. A ação principal da tela,
          então usa action/primary e text/on-primary como o Botão primário (laranja no Light, azul
          no Dark); o action/secondary do Figma invertia as cores dos dois temas. */}
      <Pressable
        onPress={() => abrirNovo()}
        accessibilityRole="button"
        accessibilityLabel={t('diario.registrar')}
        style={({ pressed }) => [
          styles.registrar,
          { bottom: espacoBarra + space[24], backgroundColor: pressed ? cores.action.primary.pressed : cores.action.primary.default },
        ]}
      >
        <Premo tamanho={42} />
        <Texto estilo="Texto/Botões e rótulos" cor={cores.text['on-primary']}>
          {t('diario.registrar')}
        </Texto>
      </Pressable>

      {aviso}

      <Folha visivel={opcoes} onFechar={() => setOpcoes(false)} titulo={t('diario.visao')} descricao={t('diario.visaoDesc')}>
        <View style={styles.opcoesVisao}>
          <Filtro rotulo={t('diario.lista')} ativo={prefs.visao === 'lista'} onPress={() => mudarPrefs({ visao: 'lista' })} />
          <Filtro rotulo={t('diario.linha')} ativo={prefs.visao === 'linha'} onPress={() => mudarPrefs({ visao: 'linha' })} />
        </View>
        <AjustesLembreteDiario />
        <View style={styles.opcaoLinha}>
          <View style={styles.flex}>
            <Texto estilo="Texto/Médio">{t('diario.mostrarCheckins')}</Texto>
            <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
              {t('diario.checkinsDesc')}
            </Texto>
          </View>
          <Alternancia rotulo={t('diario.mostrarCheckins')} ligado={prefs.semTexto} onMudar={(v) => mudarPrefs({ semTexto: v })} />
        </View>
      </Folha>
    </SafeAreaView>
  );
}

/** "Esmaecer" do Figma: degradê de transparente para bg/base no pé da linha do tempo. */
function Esmaecer({ altura, cor }: { altura: number; cor: string }) {
  return (
    <View pointerEvents="none" style={[styles.esmaecer, { height: altura }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="esmaecer" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={cor} stopOpacity={0} />
            <Stop offset="0.45" stopColor={cor} stopOpacity={1} />
            <Stop offset="1" stopColor={cor} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#esmaecer)" />
      </Svg>
    </View>
  );
}

/** Página de hoje (Figma 752:6643): a data, a pergunta do dia (as setas trocam) e os atalhos para escrever. */
function PaginaDeHoje({
  pergunta,
  onTrocarPergunta,
  onNovo,
}: {
  pergunta: string;
  onTrocarPergunta: () => void;
  onNovo: (params?: Record<string, string>) => void;
}) {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  const hoje = new Date();
  const rotuloData = idioma === 'pt-BR'
    ? `${DIAS_SEMANA[hoje.getDay()]}, ${hoje.getDate()}`
    : formatos[idioma].diaDaSemana.format(hoje);
  return (
    <Aparecer deslocamento={8} duracao={600}>
      <View style={[styles.pagina, { backgroundColor: cores.bg.raised, borderColor: cores.vidro.borda }]}>
        <View style={styles.paginaTopo}>
          <Texto estilo="Legenda/Pequena" cor={cores.text.accent}>
            {t('comum.hoje')} · {rotuloData}
          </Texto>
          <Pressable onPress={onTrocarPergunta} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('diario.outraPergunta')}>
            <Icone nome="sincronizar-setas" cor={cores.icon.primary} />
          </Pressable>
        </View>
        <Pressable onPress={() => onNovo({ pergunta })} accessibilityRole="button">
          <Texto estilo="Títulos/Pequeno">{pergunta}</Texto>
        </Pressable>
        <ComeceAEscrever
          onEscrever={() => onNovo({ pergunta })}
          onAudio={() => onNovo({ pergunta, acao: 'audio' })}
          onFoto={() => onNovo({ pergunta, acao: 'foto' })}
        />
      </View>
    </Aparecer>
  );
}

function Indice({
  momentos,
  mes,
  setMes,
  semTexto,
  pagina,
  onOpcoes,
  onAbrirMomento,
}: {
  momentos: Momento[];
  mes: { ano: number; mes: number };
  setMes: (m: { ano: number; mes: number }) => void;
  semTexto: boolean;
  /** A Página de hoje. */
  pagina: ReactNode;
  onOpcoes: () => void;
  /** No Índice, tocar abre o próprio momento (o dia aberto é da linha do tempo). */
  onAbrirMomento: (em: number) => void;
}) {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  const espacoBarra = useEspacoBarra();
  const falhouLeitura = useFalhaLeitura();
  const hoje = new Date();
  const esteMes = mes.ano === hoje.getFullYear() && mes.mes === hoje.getMonth();
  const dataMes = new Date(mes.ano, mes.mes, 1);
  const nome = idioma === 'pt-BR' ? MESES[mes.mes] : formatos[idioma].mes.format(dataMes);
  const mesFormatado = idioma === 'pt-BR' ? nomeMes(mes.mes) : nome;
  const tituloMes = mes.ano === hoje.getFullYear() ? mesFormatado : idioma === 'pt-BR'
    ? `${mesFormatado} de ${mes.ano}`
    : formatos[idioma].mesAno.format(dataMes);

  const doMes = useMemo(
    () =>
      momentos.filter((m) => {
        const d = new Date(m.em);
        return d.getFullYear() === mes.ano && d.getMonth() === mes.mes && (semTexto || !!m.texto || !!m.anexos?.length);
      }),
    [momentos, mes, semTexto],
  );

  const filtrados = doMes;

  const grupos = useMemo(() => {
    const g: { rotulo: string; itens: Momento[] }[] = [];
    const add = (rotulo: string, m: Momento) => {
      const ultimo = g[g.length - 1];
      if (ultimo?.rotulo === rotulo) ultimo.itens.push(m);
      else g.push({ rotulo, itens: [m] });
    };
    for (const m of filtrados) {
      const n = diasAtras(m.em);
      const rotulo = n === 0 ? t('comum.hoje')
        : n === 1 ? t('comum.ontem')
        : n < 7 ? t('comum.estaSemana')
        : esteMes ? t('diario.maisCedo', { mes: nome }) : mesFormatado;
      add(rotulo, m);
    }
    return g;
  }, [filtrados, esteMes, mesFormatado, nome, t]);

  const mudarMes = (delta: number) => {
    const d = new Date(mes.ano, mes.mes + delta, 1);
    setMes({ ano: d.getFullYear(), mes: d.getMonth() });
  };

  const recente = filtrados[0]?.em;

  return (
    <ScrollView
      contentContainerStyle={[styles.margem, { paddingBottom: espacoBarra + 120 }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.topo}>
        <BuscaDiario onPress={() => router.push('/diario/busca')} onControles={onOpcoes} />

        {pagina}
      </View>

      <View style={styles.mes}>
        <Texto estilo="Títulos/Médio">{tituloMes}</Texto>
        <View style={styles.setas}>
          <Pressable onPress={() => mudarMes(-1)} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('diario.anterior')}>
            <ChevronEsquerda width={24} height={24} corTraco={cores.icon.primary} />
          </Pressable>
          <Pressable
            onPress={() => mudarMes(1)}
            disabled={esteMes}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('diario.proximo')}
            accessibilityState={{ disabled: esteMes }}
          >
            <ChevronDireita width={24} height={24} corTraco={esteMes ? cores.text.disabled : cores.icon.primary} />
          </Pressable>
        </View>
      </View>

      <Aparecer key={`${mes.ano}-${mes.mes}`} deslocamento={6} duracao={400} style={styles.lista}>
        {grupos.length ? (
          grupos.map((g) => (
            <View key={g.rotulo} style={styles.lista}>
              <GrupoIndice rotulo={g.rotulo} />
              {g.itens.map((m) => (
                <ItemIndice key={m.em} momento={m} recente={m.em === recente && diasAtras(m.em) === 0} onPress={() => onAbrirMomento(m.em)} />
              ))}
            </View>
          ))
        ) : falhouLeitura ? (
          <View style={[styles.vazio, styles.erroLeitura]} accessibilityLiveRegion="polite">
            <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} style={styles.centro}>
              {t('diario.erroLer')}
            </Texto>
            <Botao rotulo={t('diario.tentarDeNovo')} estilo="secundario" onPress={() => tentarLerDeNovo()} />
          </View>
        ) : (
          <View style={styles.vazio}>
            <Texto estilo="Texto/Pequeno" cor={cores.text.tertiary} style={styles.centro}>
              {esteMes
                ? t('diario.mesVazio')
                : t('diario.semMomentosEm', { mes: nome })}
            </Texto>
          </View>
        )}
      </Aparecer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  inicio: { gap: space[24] },
  cabecalho: { gap: space[8] },
  flex: { flex: 1 },
  margem: { paddingHorizontal: space[24] },
  topo: { paddingTop: space[12], gap: 18, marginBottom: 25 },
  centro: { flex: 1, textAlign: 'center' },
  pagina: { gap: space[20], padding: space[16], borderRadius: radius.page, borderWidth: 1 },
  // na linha do tempo, a Página de hoje fica entre a busca e a constelação
  paginaLinha: { paddingTop: 18, paddingBottom: space[32] },
  paginaTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mes: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 48, marginBottom: space[16] },
  setas: { flexDirection: 'row', gap: 10 },
  lista: { gap: 9 },
  vazio: { paddingVertical: space[40] },
  erroLeitura: { gap: space[16] },
  registrar: {
    position: 'absolute',
    right: space[12],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: space[8],
    paddingRight: 22,
    paddingVertical: space[8],
    borderRadius: radius.full,
  },
  esmaecer: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  opcoesVisao: { flexDirection: 'row', gap: space[8] },
  opcaoLinha: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
});
