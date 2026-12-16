import { router } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appPorId, comAppsDoAparelho, useApps } from '@/data/apps';
import {
  appsAcompanhados,
  apagarGrupo,
  grupoDoApp,
  ID_LIVRE,
  INTERVALO_MAXIMO,
  INTERVALO_MINIMO,
  INTERVALOS,
  MENSAGENS_PRONTAS,
  MODOS,
  ORDEM_MODOS,
  PAUSA_MAXIMA,
  PAUSA_MINIMA,
  PAUSAS,
  salvarGrupo,
  type AoIgnorar,
  type Grupo,
} from '@/data/gruposHome';
import {
  autoresDoPeriodo,
  frasesDoPeriodo,
  nomeDoPeriodo,
  PERIODOS,
  sortearFrase,
  type PeriodoFilosofico,
} from '@/data/frases';
import { localizarAutor, localizarFrase } from '@/data/frasesTraducoes';
import { gravarTempoFixo, TEMPOS_FIXOS, useTemposFixos } from '@/data/pausa';
import { borderWidth, inset, radius, space, useTema } from '@/theme';
import { useIdioma } from '@/i18n';
import { FundoGranulado } from '@/components/fundo/FundoGranulado';

import { Aparecer } from '../animacao';
import { Botao } from '../Botao';
import { CabecalhoVoltar } from '../CabecalhoVoltar';
import { CampoTexto } from '../CampoTexto';
import { fundoDoTom } from '../Etiqueta';
import { Filtro } from '../Filtro';
import { Folha } from '../Folha';
import { IconeApp } from '../home/Grupos';
import { Icone } from '../Icone';
import { Texto } from '../Texto';

import { FolhaIcone } from './FolhaIcone';
import { OpcoesTimer } from './OpcoesTimer';
import { mensagemGrupo, modoGrupo, nomeGrupo, periodoGrupo, textoGrupo } from './textos';

type Props = { inicial: Grupo; novo: boolean };

/**
 * Criar grupo / abrir e editar grupo (sem design no Figma). Uma tela só, em seções:
 * nome e ícone, regra (Não interromper / Apenas pausar / Cuidar tempo), os ajustes da regra
 * (tempo de pausa, mensagem, lembretes) e os aplicativos. Ramificações em folhas: ícone,
 * mensagem, adicionar apps e desfazer o grupo. O "Livre" não muda de nome nem é desfeito,
 * e os apps dele são os que não estão em nenhum grupo.
 */
export function EditorGrupo({ inicial, novo }: Props) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const t = (texto: string) => textoGrupo(idioma, texto);
  const [g, setG] = useState<Grupo>(inicial);
  const [folha, setFolha] = useState<'icone' | 'mensagem' | 'apps' | 'desfazer' | 'pausa' | 'intervalo' | null>(null);
  const livre = g.id === ID_LIVRE;
  const fixos = useTemposFixos();
  // Folha de um app da lista: tempo fixo depois da pausa e "tirar do grupo".
  const [appFolha, setAppFolha] = useState<string | null>(null);
  const temTempo = g.modo !== 'nao-interromper';
  const subtituloApp = (id: string) =>
    !temTempo ? t('Abre sem pausa') : fixos[id] ? t('Abre por {n} min').replace('{n}', String(fixos[id])) : t('Pergunta o tempo');
  const mudar = (parte: Partial<Grupo>) => setG((x) => ({ ...x, ...parte }));
  const nomeValido = g.nome.trim().length > 0;
  const comPausa = g.modo === 'apenas-pausar' || (g.modo === 'cuidar-tempo' && g.aoIgnorar === 'pausa');

  const salvar = () => {
    if (!nomeValido) return;
    salvarGrupo({ ...g, nome: g.nome.trim() });
    router.back();
  };

  const desfazer = () => {
    setFolha(null);
    apagarGrupo(g.id);
    router.back();
  };

  return (
    <SafeAreaView style={[styles.tela, { backgroundColor: cores.vidro.suave }]} edges={['top', 'bottom', 'left', 'right']}>
      <FundoGranulado contexto="home" />
      <View style={styles.margemTopo}>
        <CabecalhoVoltar rotulo={t(novo ? 'Novo grupo' : 'Grupo')} />
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
          {/* Nome e ícone */}
          <Aparecer style={styles.identidade}>
            <Pressable
              onPress={() => setFolha('icone')}
              accessibilityRole="button"
              accessibilityLabel={t('Trocar o ícone do grupo')}
              style={[styles.iconeGrande, { backgroundColor: fundoDoTom(cores, MODOS[g.modo].tom) }]}
            >
              <Icone nome={g.icone} tamanho={32} />
              <View style={[styles.lapis, { backgroundColor: cores.vidro.base, borderColor: cores.vidro.borda }]}>
                <Icone nome="lapis" tamanho={12} />
              </View>
            </Pressable>
            {livre ? (
              <View style={styles.flex}>
                <Texto estilo="Títulos/Grande">{t('Livre')}</Texto>
                <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
                  {t('Fixado · os apps que não estão em nenhum grupo')}
                </Texto>
              </View>
            ) : (
              <View style={styles.flex}>
                <CampoTexto
                  rotulo={t('Nome do grupo')}
                  placeholder={t('Ex.: Trabalho, Música, Estudos')}
                  value={g.nome}
                  onChangeText={(nome) => mudar({ nome })}
                  maxLength={24}
                  autoFocus={novo}
                />
              </View>
            )}
          </Aparecer>

          {/* Regra */}
          <Secao titulo={t('Regra')} atraso={100}>
            <View style={styles.lista}>
              {ORDEM_MODOS.map((m) => (
                <Opcao
                  key={m}
                  ativo={g.modo === m}
                  titulo={modoGrupo(idioma, m)}
                  descricao={modoGrupo(idioma, m, true)}
                  icone={<SeloModo modo={m} />}
                  onPress={() => mudar({ modo: m })}
                />
              ))}
            </View>
          </Secao>

          {/* Ajustes de cada regra */}
          {g.modo === 'nao-interromper' ? (
            <Aparecer key="nao" style={[styles.nota, { backgroundColor: cores.bg['success-subtle'] }]}>
              <Texto estilo="Texto/Pequeno">
                {t('Os apps deste grupo abrem direto, sem pausa nem lembretes. Bom para o que te faz bem.')}
              </Texto>
            </Aparecer>
          ) : null}

          {g.modo === 'cuidar-tempo' ? (
            <Aparecer key="cuidar" style={styles.blocos}>
              <Secao titulo={t('Lembrar a cada')} descricao={t('Uma notificação enquanto você usa os apps deste grupo.')}>
                <Chips
                  valores={INTERVALOS}
                  atual={g.intervaloMin}
                  rotulo={(v) => `${v} min`}
                  onEscolher={(intervaloMin) => mudar({ intervaloMin })}
                  extra={{
                    rotulo: INTERVALOS.includes(g.intervaloMin) ? t('Personalizado') : `${g.intervaloMin} min · ${t('editar')}`,
                    ativo: !INTERVALOS.includes(g.intervaloMin),
                    onPress: () => setFolha('intervalo'),
                  }}
                />
              </Secao>
              <Secao titulo={t('Se você ignorar o lembrete')}>
                <View style={styles.lista}>
                  {(
                    [
                      ['resetar', 'Só reiniciar o timer', 'O lembrete volta depois do mesmo intervalo.'],
                      ['pausa', 'Levar para a pausa', 'Você passa pela pausa antes de continuar no app.'],
                    ] as [AoIgnorar, string, string][]
                  ).map(([v, titulo, descricao]) => (
                    <Opcao
                      key={v}
                      ativo={g.aoIgnorar === v}
                      titulo={t(titulo)}
                      descricao={t(descricao)}
                      onPress={() => mudar({ aoIgnorar: v })}
                    />
                  ))}
                </View>
              </Secao>
            </Aparecer>
          ) : null}

          {comPausa ? (
            <Aparecer key="pausa" style={styles.blocos}>
              <Secao titulo={t('Tempo de pausa')} descricao={t('Quanto tempo você espera antes de poder abrir o app.')}>
                <Chips
                  valores={PAUSAS}
                  atual={g.pausaSegundos}
                  rotulo={(v) => `${v} s`}
                  onEscolher={(pausaSegundos) => mudar({ pausaSegundos })}
                  extra={{
                    rotulo: PAUSAS.includes(g.pausaSegundos) ? t('Personalizar') : `${g.pausaSegundos} s · ${t('editar')}`,
                    ativo: !PAUSAS.includes(g.pausaSegundos),
                    onPress: () => setFolha('pausa'),
                  }}
                />
              </Secao>
              <Secao titulo={t('Mensagem da pausa')}>
                <Pressable
                  onPress={() => setFolha('mensagem')}
                  accessibilityRole="button"
                  accessibilityLabel={`${t('Mensagem da pausa')}: ${g.mensagemFilosofica ? `${t('frases filosóficas')}, ${periodoGrupo(idioma, g.periodoFilosofico, nomeDoPeriodo(g.periodoFilosofico))}` : mensagemGrupo(idioma, g.mensagem)}. ${t('Trocar')}`}
                  style={({ pressed }) => [
                    styles.linhaAcao,
                    { backgroundColor: cores.vidro.base, opacity: pressed ? 0.85 : 1 },
                  ]}
                >
                  <Icone nome="aspas" tamanho={20} />
                  <View style={styles.flex}>
                    <Texto estilo="Texto/Médio">
                      {g.mensagemFilosofica ? t('Frases filosóficas, uma a cada pausa') : mensagemGrupo(idioma, g.mensagem)}
                    </Texto>
                    {g.mensagemFilosofica ? (
                      <Texto estilo="Legenda/Pequena" cor={cores.text.secondary}>
                        {periodoGrupo(idioma, g.periodoFilosofico, nomeDoPeriodo(g.periodoFilosofico))}
                      </Texto>
                    ) : null}
                  </View>
                  <Icone nome="lapis" tamanho={18} cor={cores.text.tertiary} />
                </Pressable>
              </Secao>
              <PreviaPausa grupo={g} />
            </Aparecer>
          ) : null}

          {g.modo !== 'nao-interromper' ? (
            <Aparecer key="timer" style={styles.blocos}>
              <Secao
                titulo={t('Timer no app')}
                descricao={t(
                  g.modo === 'cuidar-tempo'
                    ? 'Mostra quanto falta para o próximo lembrete enquanto você usa o app.'
                    : 'Mostra quanto falta do tempo que você escolheu depois da pausa.',
                )}
              >
                <OpcoesTimer grupo={g} onMudar={mudar} />
              </Secao>
            </Aparecer>
          ) : null}

          {/* Aplicativos */}
          <Secao
            titulo={t('Aplicativos')}
            descricao={t(
              livre
                ? 'Os apps sem grupo ficam aqui. Para tirar um app do Livre, adicione-o a outro grupo.'
                : 'Toque num app para escolher o tempo depois da pausa ou tirá-lo do grupo.',
            )}
          >
            <View style={styles.lista}>
              {g.apps.length ? (
                g.apps.map((id) => {
                  const app = appPorId(id);
                  return (
                    // Opção B: o tempo aparece como subtítulo; tocar abre a folha do app.
                    <Pressable
                      key={id}
                      onPress={() => setAppFolha(id)}
                      accessibilityRole="button"
                      accessibilityLabel={`${app?.nome ?? id}, ${subtituloApp(id)}`}
                      style={({ pressed }) => [styles.linhaAcao, { backgroundColor: cores.vidro.base, opacity: pressed ? 0.7 : 1 }]}
                    >
                      <IconeApp id={id} />
                      <View style={styles.flex}>
                        <Texto estilo="Texto/Médio">{app?.nome ?? id}</Texto>
                        <Texto estilo="Legenda/Pequena" cor={cores.text.secondary}>
                          {subtituloApp(id)}
                        </Texto>
                      </View>
                      <Texto estilo="Títulos/Pequeno" cor={cores.icon.secondary}>
                        ›
                      </Texto>
                    </Pressable>
                  );
                })
              ) : (
                <Texto estilo="Texto/Pequeno" cor={cores.text.tertiary}>
                  {t(livre ? 'Todos os seus apps já estão em algum grupo.' : 'Nenhum app neste grupo ainda.')}
                </Texto>
              )}
              {livre ? null : (
                <Botao
                  rotulo={t('Adicionar apps')}
                  estilo="secundario"
                  icone={(cor) => <Icone nome="adicionar" tamanho={20} cor={cor} />}
                  onPress={() => setFolha('apps')}
                />
              )}
            </View>
          </Secao>

          {novo || livre ? null : (
            <Pressable
              onPress={() => setFolha('desfazer')}
              accessibilityRole="button"
              style={styles.desfazer}
              hitSlop={8}
            >
              <Icone nome="lixeira" tamanho={18} cor={cores.feedback.error} />
              <Texto estilo="Texto/Botões e rótulos" cor={cores.feedback.error}>
                {t('Desfazer grupo')}
              </Texto>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.rodape}>
        <Botao
          rotulo={t(novo ? 'Criar grupo' : 'Salvar')}
          corRotulo={cores.text['on-primary']}
          estado={nomeValido ? 'normal' : 'desabilitado'}
          onPress={salvar}
        />
      </View>

      <Folha
        visivel={appFolha !== null}
        onFechar={() => setAppFolha(null)}
        titulo={appFolha ? (appPorId(appFolha)?.nome ?? appFolha) : ''}
        descricao={temTempo ? t('Com um tempo fixo, depois da pausa o app abre direto por esse tempo, sem perguntar.') : undefined}
      >
        {appFolha && temTempo ? (
          <View style={styles.temposFolha}>
            <Filtro rotulo={t('Perguntar')} ativo={!fixos[appFolha]} onPress={() => gravarTempoFixo(appFolha, null)} />
            {TEMPOS_FIXOS.map((m) => (
              <Filtro key={m} rotulo={`${m} min`} ativo={fixos[appFolha] === m} onPress={() => gravarTempoFixo(appFolha, m)} />
            ))}
          </View>
        ) : null}
        {appFolha && !livre ? (
          <Botao
            rotulo={t('Tirar do grupo')}
            estilo="secundario"
            icone={(cor) => <Icone nome="subtrair" tamanho={18} cor={cor} />}
            onPress={() => {
              mudar({ apps: g.apps.filter((x) => x !== appFolha) });
              setAppFolha(null);
            }}
          />
        ) : null}
        <Botao rotulo={t('Pronto')} onPress={() => setAppFolha(null)} />
      </Folha>

      <FolhaIcone
        visivel={folha === 'icone'}
        atual={g.icone}
        onFechar={() => setFolha(null)}
        onEscolher={(icone) => {
          mudar({ icone });
          setFolha(null);
        }}
      />
      <FolhaMensagem
        visivel={folha === 'mensagem'}
        atual={g.mensagem}
        filosofica={!!g.mensagemFilosofica}
        periodo={g.periodoFilosofico ?? null}
        onFechar={() => setFolha(null)}
        onEscolher={(mensagem, periodo) => {
          mudar(
            mensagem === null
              ? { mensagemFilosofica: true, periodoFilosofico: periodo ?? null }
              : { mensagem, mensagemFilosofica: false },
          );
          setFolha(null);
        }}
      />
      <FolhaPausa
        visivel={folha === 'pausa'}
        atual={g.pausaSegundos}
        onFechar={() => setFolha(null)}
        onEscolher={(pausaSegundos) => {
          mudar({ pausaSegundos });
          setFolha(null);
        }}
      />
      <FolhaIntervalo
        visivel={folha === 'intervalo'}
        atual={g.intervaloMin}
        onFechar={() => setFolha(null)}
        onEscolher={(intervaloMin) => {
          mudar({ intervaloMin });
          setFolha(null);
        }}
      />
      <FolhaApps
        visivel={folha === 'apps'}
        grupo={g}
        onFechar={() => setFolha(null)}
        onConfirmar={(apps) => {
          mudar({ apps });
          setFolha(null);
        }}
      />
      <Folha
        visivel={folha === 'desfazer'}
        onFechar={() => setFolha(null)}
        titulo={t('Desfazer este grupo?')}
        descricao={idioma === 'en' ? `The group ${g.nome} will be deleted and its apps will return to Ungrouped with its rule.` : idioma === 'es' ? `El grupo ${g.nome} desaparecerá y sus apps volverán a Sin grupo con su regla.` : `O grupo ${g.nome} some e os apps dele voltam para o Livre, com a regra do Livre.`}
      >
        <View style={styles.lista}>
          <Botao rotulo={t('Desfazer grupo')} estado="erro" onPress={desfazer} />
          <Botao rotulo={t('Cancelar')} estilo="secundario" onPress={() => setFolha(null)} />
        </View>
      </Folha>
    </SafeAreaView>
  );
}

function Secao({
  titulo,
  descricao,
  atraso,
  children,
}: {
  titulo: string;
  descricao?: string;
  atraso?: number;
  children: ReactNode;
}) {
  const { cores } = useTema();
  return (
    <Aparecer atraso={atraso} style={styles.secao}>
      <View style={styles.cabecalho}>
        <Texto estilo="Títulos/Pequeno">{titulo}</Texto>
        {descricao ? (
          <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
            {descricao}
          </Texto>
        ) : null}
      </View>
      {children}
    </Aparecer>
  );
}

/** Opção de escolha única: card com título e descrição; o escolhido ganha a borda border/focus e o ponto. */
function Opcao({
  ativo,
  titulo,
  descricao,
  icone,
  onPress,
  fundo,
  acessorio,
}: {
  ativo: boolean;
  titulo: string;
  descricao: string;
  icone?: ReactNode;
  onPress: () => void;
  /** Fundo do card. Nas folhas (bg/raised), use bg/base para ter contraste. */
  fundo?: string;
  /** Um botão a mais antes do rádio (ex.: o "•••" das frases filosóficas). */
  acessorio?: ReactNode;
}) {
  const { cores } = useTema();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: ativo }}
      style={({ pressed }) => [
        styles.opcao,
        {
          backgroundColor: fundo ?? cores.bg.raised,
          borderColor: ativo ? cores.border.focus : 'transparent',
          borderWidth: ativo ? borderWidth.thick : borderWidth.thin,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {icone}
      <View style={styles.flex}>
        <Texto estilo="Texto/Botões e rótulos">{titulo}</Texto>
        {descricao ? (
          <Texto estilo="Legenda/Pequena" cor={cores.text.secondary}>
            {descricao}
          </Texto>
        ) : null}
      </View>
      {acessorio}
      <View style={[styles.radio, { borderColor: ativo ? cores.border.focus : cores.border.subtle }]}>
        {ativo ? <View style={[styles.radioPonto, { backgroundColor: cores.action.primary.default }]} /> : null}
      </View>
    </Pressable>
  );
}

/** Círculo com o ícone da regra, no fundo do tom dela. */
function SeloModo({ modo }: { modo: Grupo['modo'] }) {
  const { cores } = useTema();
  const { tom, icone: I } = MODOS[modo];
  return (
    <View style={[styles.seloModo, { backgroundColor: fundoDoTom(cores, tom) }]}>
      <I width={16} height={16} corTraco={cores.text.primary} />
    </View>
  );
}

function Chips({
  valores,
  atual,
  rotulo,
  onEscolher,
  extra,
}: {
  valores: number[];
  atual: number;
  rotulo: (v: number) => string;
  onEscolher: (v: number) => void;
  /** Um chip a mais no fim (ex.: "Personalizar"). */
  extra?: { rotulo: string; ativo: boolean; onPress: () => void };
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sangria} contentContainerStyle={styles.chips}>
      {valores.map((v) => (
        <Filtro key={v} rotulo={rotulo(v)} ativo={v === atual} onPress={() => onEscolher(v)} />
      ))}
      {extra ? <Filtro rotulo={extra.rotulo} ativo={extra.ativo} onPress={extra.onPress} /> : null}
    </ScrollView>
  );
}

/** Prévia (só visual) da tela de pausa: o rótulo acima do quadro, e nele a contagem e a mensagem. */
function PreviaPausa({ grupo }: { grupo: Grupo }) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  // Com as frases filosóficas, a prévia mostra uma do período escolhido (outra a cada troca).
  const periodo = grupo.periodoFilosofico ?? null;
  const exemplo = useMemo(() => sortearFrase(periodo), [periodo]);
  const exemploLocalizado = localizarFrase(exemplo, idioma);
  return (
    <View style={styles.previaBloco}>
    <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
      {textoGrupo(idioma, 'PRÉVIA DA PAUSA')}
    </Texto>
    <View style={[styles.previa, { backgroundColor: cores.vidro.suave, borderColor: cores.border.subtle }]}>
      <View style={[styles.contagem, { borderColor: cores.vidro.borda }]}>
        <Texto estilo="Títulos/Médio">{grupo.pausaSegundos}s</Texto>
      </View>
      <Texto estilo="Títulos/Médio" style={styles.centro}>
        {grupo.mensagemFilosofica ? exemploLocalizado.texto : mensagemGrupo(idioma, grupo.mensagem)}
      </Texto>
      {grupo.mensagemFilosofica ? (
        <Texto estilo="Legenda/Pequena" cor={cores.text.secondary} style={styles.centro}>
          {exemploLocalizado.autor}
        </Texto>
      ) : null}
    </View>
    </View>
  );
}

/** Tempo de pausa personalizado: de 1 em 1 ou de 5 em 5 segundos, entre 3 s e 5 min. */
function FolhaPausa({
  visivel,
  atual,
  onFechar,
  onEscolher,
}: {
  visivel: boolean;
  atual: number;
  onFechar: () => void;
  onEscolher: (s: number) => void;
}) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const t = (texto: string) => textoGrupo(idioma, texto);
  const [valor, setValor] = useState(atual);
  const [aberta, setAberta] = useState(visivel);
  if (visivel !== aberta) {
    setAberta(visivel);
    if (visivel) setValor(atual);
  }
  const somar = (d: number) => setValor((v) => Math.min(PAUSA_MAXIMA, Math.max(PAUSA_MINIMA, v + d)));
  const rotulo = valor >= 60 ? `${Math.floor(valor / 60)} min${valor % 60 ? ` ${valor % 60} s` : ''}` : `${valor} s`;
  return (
    <Folha
      visivel={visivel}
      onFechar={onFechar}
      titulo={t('Tempo de pausa')}
      descricao={idioma === 'en' ? `How long you wait before opening the app. At least ${PAUSA_MINIMA} seconds.` : idioma === 'es' ? `Cuánto esperas antes de abrir la app. Como mínimo ${PAUSA_MINIMA} segundos.` : `Quanto tempo você espera antes de abrir o app. No mínimo ${PAUSA_MINIMA} segundos.`}
    >
      <View style={styles.seletor}>
        {[-5, -1].map((d) => (
          <Pressable
            key={d}
            onPress={() => somar(d)}
            disabled={valor <= PAUSA_MINIMA}
            accessibilityRole="button"
            accessibilityLabel={`${t('Menos')} ${-d} ${t('segundos')}`}
            style={[styles.passoPausa, { backgroundColor: cores.vidro.suave, opacity: valor <= PAUSA_MINIMA ? 0.4 : 1 }]}
          >
            <Texto estilo="Texto/Botões e rótulos">{d}</Texto>
          </Pressable>
        ))}
        <Texto estilo="Títulos/Grande" style={styles.valorPausa} accessibilityLiveRegion="polite">
          {rotulo}
        </Texto>
        {[1, 5].map((d) => (
          <Pressable
            key={d}
            onPress={() => somar(d)}
            disabled={valor >= PAUSA_MAXIMA}
            accessibilityRole="button"
            accessibilityLabel={`${t('Mais')} ${d} ${t('segundos')}`}
            style={[styles.passoPausa, { backgroundColor: cores.vidro.suave, opacity: valor >= PAUSA_MAXIMA ? 0.4 : 1 }]}
          >
            <Texto estilo="Texto/Botões e rótulos">+{d}</Texto>
          </Pressable>
        ))}
      </View>
      <Botao rotulo={`${t('Usar')} ${rotulo}`} onPress={() => onEscolher(valor)} />
    </Folha>
  );
}

/** Intervalo personalizado do "Cuidar tempo", em minutos (1 a 180). */
function FolhaIntervalo({
  visivel,
  atual,
  onFechar,
  onEscolher,
}: {
  visivel: boolean;
  atual: number;
  onFechar: () => void;
  onEscolher: (min: number) => void;
}) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const t = (texto: string) => textoGrupo(idioma, texto);
  const [valor, setValor] = useState(atual);
  const [aberta, setAberta] = useState(visivel);
  if (visivel !== aberta) {
    setAberta(visivel);
    if (visivel) setValor(atual);
  }
  const somar = (d: number) => setValor((v) => Math.min(INTERVALO_MAXIMO, Math.max(INTERVALO_MINIMO, v + d)));
  const rotulo = valor >= 60 ? `${Math.floor(valor / 60)} h${valor % 60 ? ` ${valor % 60} min` : ''}` : `${valor} min`;
  return (
    <Folha
      visivel={visivel}
      onFechar={onFechar}
      titulo={t('Lembrar a cada')}
      descricao={idioma === 'en' ? `From ${INTERVALO_MINIMO} minute to ${INTERVALO_MAXIMO / 60} hours between reminders.` : idioma === 'es' ? `De ${INTERVALO_MINIMO} minuto a ${INTERVALO_MAXIMO / 60} horas entre recordatorios.` : `De ${INTERVALO_MINIMO} minuto a ${INTERVALO_MAXIMO / 60} horas entre um lembrete e outro.`}
    >
      <View style={styles.seletor}>
        {[-5, -1].map((d) => (
          <Pressable
            key={d}
            onPress={() => somar(d)}
            disabled={valor <= INTERVALO_MINIMO}
            accessibilityRole="button"
            accessibilityLabel={`${t('Menos')} ${-d} ${t(d === -1 ? 'minuto' : 'minutos')}`}
            style={[styles.passoPausa, { backgroundColor: cores.vidro.suave, opacity: valor <= INTERVALO_MINIMO ? 0.4 : 1 }]}
          >
            <Texto estilo="Texto/Botões e rótulos">{d}</Texto>
          </Pressable>
        ))}
        <Texto estilo="Títulos/Grande" style={styles.valorPausa} accessibilityLiveRegion="polite">
          {rotulo}
        </Texto>
        {[1, 5].map((d) => (
          <Pressable
            key={d}
            onPress={() => somar(d)}
            disabled={valor >= INTERVALO_MAXIMO}
            accessibilityRole="button"
            accessibilityLabel={`${t('Mais')} ${d} ${t(d === 1 ? 'minuto' : 'minutos')}`}
            style={[styles.passoPausa, { backgroundColor: cores.vidro.suave, opacity: valor >= INTERVALO_MAXIMO ? 0.4 : 1 }]}
          >
            <Texto estilo="Texto/Botões e rótulos">+{d}</Texto>
          </Pressable>
        ))}
      </View>
      <Botao rotulo={`${t('Usar')} ${rotulo}`} onPress={() => onEscolher(valor)} />
    </Folha>
  );
}

function FolhaMensagem({
  visivel,
  atual,
  filosofica,
  periodo,
  onFechar,
  onEscolher,
}: {
  visivel: boolean;
  atual: string;
  /** As frases filosóficas estão escolhidas. */
  filosofica: boolean;
  /** Período das frases filosóficas (null = todos). */
  periodo: PeriodoFilosofico | null;
  onFechar: () => void;
  /** null = frases filosóficas, do `periodo` escolhido (null = todos). */
  onEscolher: (m: string | null, periodo?: PeriodoFilosofico | null) => void;
}) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const t = (texto: string) => textoGrupo(idioma, texto);
  const propria = MENSAGENS_PRONTAS.includes(atual) ? '' : atual;
  const [texto, setTexto] = useState(propria);
  // Menu dos períodos (aberto pelo "•••" das frases); fecha sempre que a folha reabre.
  const [periodos, setPeriodos] = useState(false);
  const [aberta, setAberta] = useState(visivel);
  if (visivel !== aberta) {
    setAberta(visivel);
    if (visivel) setPeriodos(false);
  }
  const descricaoFrases = filosofica
    ? `${periodoGrupo(idioma, periodo, nomeDoPeriodo(periodo))} · ${t('uma frase diferente a cada pausa')}`
    : t('Uma frase diferente a cada pausa. Toque em ••• para escolher o período.');
  return (
    <Folha
      visivel={visivel}
      onFechar={onFechar}
      titulo={t('Mensagem da pausa')}
      descricao={t('Aparece na pausa, antes de abrir o app.')}
    >
      <ScrollView style={styles.listaMensagens} keyboardShouldPersistTaps="handled">
      <View style={styles.lista}>
        <Opcao
          ativo={filosofica}
          titulo={t('Frases filosóficas')}
          descricao={descricaoFrases}
          icone={<Icone nome="aspas" tamanho={20} />}
          fundo={cores.vidro.base}
          onPress={() => onEscolher(null, periodo)}
          acessorio={
            <Pressable
              onPress={() => setPeriodos((v) => !v)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('Escolher o período das frases')}
              accessibilityState={{ expanded: periodos }}
              style={({ pressed }) => [
                styles.botaoMais,
                { backgroundColor: periodos || pressed ? cores.bg.raised : 'transparent' },
              ]}
            >
              <Icone nome="menu-horizontal" tamanho={18} cor={cores.icon.primary} />
            </Pressable>
          }
        />
        {periodos ? (
          <Aparecer style={[styles.menuPeriodos, { backgroundColor: cores.vidro.suave, borderColor: cores.border.subtle }]}>
            <Texto estilo="Legenda/Pequena" cor={cores.text.secondary} style={styles.menuTitulo}>
              {t('PERÍODO DAS FRASES')}
            </Texto>
            <ItemPeriodo
              titulo={t('Todos os períodos')}
              descricao={idioma === 'en' ? `${frasesDoPeriodo(null).length} quotes, from Heraclitus to Camus` : idioma === 'es' ? `${frasesDoPeriodo(null).length} frases, de Heráclito a Camus` : `${frasesDoPeriodo(null).length} frases, de Heráclito a Camus`}
              ativo={filosofica && !periodo}
              onPress={() => onEscolher(null, null)}
            />
            {PERIODOS.map((p) => (
              <ItemPeriodo
                key={p.id}
                titulo={periodoGrupo(idioma, p.id, p.nome)}
                descricao={`${periodoGrupo(idioma, p.id, p.quando, true)} · ${autoresDoPeriodo(p.id).map((autor) => localizarAutor(autor, idioma)).join(', ')}…`}
                ativo={filosofica && periodo === p.id}
                onPress={() => onEscolher(null, p.id)}
              />
            ))}
          </Aparecer>
        ) : null}
        {MENSAGENS_PRONTAS.map((m) => (
          <Opcao key={m} ativo={!filosofica && m === atual} titulo={mensagemGrupo(idioma, m)} descricao="" fundo={cores.vidro.base} onPress={() => onEscolher(m)} />
        ))}
        <CampoTexto
          rotulo={t('Ou escreva a sua')}
          placeholder={t('Ex.: Lembra do que você combinou com você?')}
          value={texto}
          onChangeText={setTexto}
          maxLength={80}
        />
        <Botao
          rotulo={t('Usar minha mensagem')}
          estilo="secundario"
          estado={texto.trim() ? 'normal' : 'desabilitado'}
          onPress={() => texto.trim() && onEscolher(texto.trim())}
        />
      </View>
      </ScrollView>
    </Folha>
  );
}

/** Uma linha do menu de períodos: nome, época e autores, com o selo no escolhido. */
function ItemPeriodo({
  titulo,
  descricao,
  ativo,
  onPress,
}: {
  titulo: string;
  descricao: string;
  ativo: boolean;
  onPress: () => void;
}) {
  const { cores } = useTema();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: ativo }}
      style={({ pressed }) => [
        styles.itemPeriodo,
        { backgroundColor: ativo ? cores.bg.selected : pressed ? cores.bg.raised : 'transparent' },
      ]}
    >
      <View style={styles.flex}>
        <Texto estilo="Texto/Médio">{titulo}</Texto>
        <Texto estilo="Legenda/Pequena" cor={cores.text.secondary} numberOfLines={1}>
          {descricao}
        </Texto>
      </View>
      {ativo ? <Icone nome="selo" tamanho={18} cor={cores.icon.primary} /> : null}
    </Pressable>
  );
}

/** Adicionar apps: todos os apps, marcando os do grupo; os de outro grupo mostram de onde vão sair. */
function FolhaApps({
  visivel,
  grupo,
  onFechar,
  onConfirmar,
}: {
  visivel: boolean;
  grupo: Grupo;
  onFechar: () => void;
  onConfirmar: (apps: string[]) => void;
}) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const t = (texto: string) => textoGrupo(idioma, texto);
  const todos = useApps();
  const [escolhidos, setEscolhidos] = useState(grupo.apps);
  const [busca, setBusca] = useState('');
  // Reabre com os apps atuais do grupo.
  const [aberta, setAberta] = useState(visivel);
  if (visivel !== aberta) {
    setAberta(visivel);
    if (visivel) {
      setEscolhidos(grupo.apps);
      setBusca('');
    }
  }
  // No aparelho há dezenas de apps: os do grupo e os já acompanhados vêm primeiro (a ordem
  // é fixada ao abrir, para a lista não pular enquanto a pessoa marca).
  const ordem = useMemo(() => {
    const acompanhados = new Set(appsAcompanhados());
    const peso = (id: string) => (grupo.apps.includes(id) ? 0 : acompanhados.has(id) ? 1 : 2);
    return [...todos].sort((a, b) => peso(a.id) - peso(b.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todos, aberta]);
  const termo = busca.trim().toLocaleLowerCase('pt-BR');
  const lista = termo ? ordem.filter((a) => a.nome.toLocaleLowerCase('pt-BR').includes(termo)) : ordem;
  const acompanhados = new Set(appsAcompanhados());
  return (
    <Folha visivel={visivel} onFechar={onFechar} titulo={t('Aplicativos')} descricao={t('Cada app fica em um grupo só.')}>
      {comAppsDoAparelho ? (
        <CampoTexto value={busca} onChangeText={setBusca} placeholder={t('Buscar app')} acessibilidade={t('Buscar app')} />
      ) : null}
      <ScrollView style={styles.listaApps} keyboardShouldPersistTaps="handled">
        <View style={styles.lista}>
          {!todos.length ? (
            <Texto estilo="Texto/Pequeno" cor={cores.text.tertiary}>
              {t('Carregando os apps do celular…')}
            </Texto>
          ) : null}
          {lista.map((a) => {
            const marcado = escolhidos.includes(a.id);
            const outro = grupoDoApp(a.id, grupo.id);
            const ondeFica = t(acompanhados.has(a.id) ? 'No Livre' : 'Sem pausa');
            return (
              <Pressable
                key={a.id}
                onPress={() => setEscolhidos((e) => (marcado ? e.filter((x) => x !== a.id) : [...e, a.id]))}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: marcado }}
                style={[
                  styles.linhaAcao,
                  {
                    backgroundColor: cores.vidro.suave,
                    borderWidth: borderWidth.thin,
                    borderColor: marcado ? cores.border.focus : 'transparent',
                  },
                ]}
              >
                <IconeApp id={a.id} />
                <View style={styles.flex}>
                  <Texto estilo="Texto/Médio">{a.nome}</Texto>
                  <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
                    {outro ? (marcado ? (idioma === 'en' ? `Leaving ${nomeGrupo(idioma, outro)}` : idioma === 'es' ? `Sale de ${nomeGrupo(idioma, outro)}` : `Sai de ${outro.nome}`) : (idioma === 'en' ? `In ${nomeGrupo(idioma, outro)}` : idioma === 'es' ? `En ${nomeGrupo(idioma, outro)}` : `Em ${outro.nome}`)) : marcado ? t('Neste grupo') : ondeFica}
                  </Texto>
                </View>
                <View
                  style={[
                    styles.caixa,
                    {
                      borderColor: marcado ? cores.tinta.primary.default : cores.border.subtle,
                      backgroundColor: marcado ? cores.action.primary.default : 'transparent',
                    },
                  ]}
                >
                  {marcado ? <Icone nome="selo" tamanho={14} cor={cores.text['on-primary']} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={styles.confirmar}>
        <Botao
          rotulo={`${t('Confirmar')} (${escolhidos.length})`}
          corRotulo={cores.text['on-primary']}
          onPress={() => onConfirmar(escolhidos)}
        />
      </View>
    </Folha>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  margemTopo: { paddingHorizontal: inset.md },
  conteudo: { padding: inset.lg, gap: space[32], paddingBottom: space[48] },
  identidade: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  iconeGrande: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  lapis: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: borderWidth.thin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secao: { gap: space[12] },
  cabecalho: { gap: space[4] },
  blocos: { gap: space[32] },
  lista: { gap: space[8] },
  seloModo: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    paddingHorizontal: inset.md,
    paddingVertical: space[12],
    borderRadius: radius.card,
  },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: borderWidth.thick, alignItems: 'center', justifyContent: 'center' },
  radioPonto: { width: 10, height: 10, borderRadius: 5 },
  nota: { padding: inset.md, borderRadius: radius.card },
  sangria: { marginHorizontal: -inset.lg },
  chips: { paddingHorizontal: inset.lg, gap: space[8] },
  temposFolha: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  linhaAcao: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    paddingHorizontal: inset.md,
    paddingVertical: space[8],
    borderRadius: radius.card,
  },
  previaBloco: { gap: space[8] },
  previa: {
    alignItems: 'center',
    gap: space[12],
    padding: inset.lg,
    borderRadius: radius.xl,
    borderWidth: borderWidth.thin,
    borderStyle: 'dashed',
  },
  contagem: { width: 64, height: 64, borderRadius: 32, borderWidth: borderWidth.thick, alignItems: 'center', justifyContent: 'center' },
  centro: { textAlign: 'center', alignSelf: 'stretch' },
  desfazer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[8], paddingVertical: space[8] },
  rodape: { paddingHorizontal: inset.lg, paddingTop: space[12], paddingBottom: space[8] },
  listaMensagens: { maxHeight: 460 },
  botaoMais: { width: 32, height: 32, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  menuPeriodos: { padding: space[8], gap: space[2], borderRadius: radius.card, borderWidth: borderWidth.thin },
  menuTitulo: { paddingHorizontal: space[8], paddingTop: space[4], paddingBottom: space[4] },
  itemPeriodo: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    paddingHorizontal: space[8],
    paddingVertical: space[8],
    borderRadius: radius.md,
  },
  seletor: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[8] },
  passoPausa: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  valorPausa: { minWidth: 110, textAlign: 'center' },
  gradeIcones: { flexDirection: 'row', flexWrap: 'wrap', gap: space[12], justifyContent: 'center' },
  opcaoIcone: { width: 56, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  listaApps: { maxHeight: 420 },
  caixa: { width: 22, height: 22, borderRadius: 6, borderWidth: borderWidth.thick, alignItems: 'center', justifyContent: 'center' },
  confirmar: { paddingTop: space[16] },
});
