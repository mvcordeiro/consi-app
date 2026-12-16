import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Animated,
  BackHandler,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, Icone, Texto } from '@/components';
import { Aparecer, TextoAnimado, fimDoTexto } from '@/components/animacao';
import { FundoGranulado } from '@/components/fundo/FundoGranulado';
import { espalharLugares, EscolhaEmocoes, type LugarArco } from '@/components/home/BalaoArrastavel';
import { BalaoEmocao } from '@/components/home/BalaoEmocao';
import { BotaoContagem } from '@/components/home/BotaoContagem';
import { BotaoTimer } from '@/components/pausa/BotaoTimer';
import { NaoAbri } from '@/components/pausa/NaoAbri';
import { PausaBloqueada } from '@/components/pausa/PausaBloqueada';
import { RodaHobbies } from '@/components/pausa/RodaHobbies';
import { TempoNoApp } from '@/components/pausa/TempoNoApp';
import { hobbyInfo, type HobbyId } from '@/data/catalogo';
import { BalaoVazio, principais, salvarEmocao, type Emocao } from '@/data/emocoes';
import { nomeDaEmocaoNoIdioma } from '@/data/nomesEmocoesTextos';
import { sortearFrase } from '@/data/frases';
import { localizarFrase } from '@/data/frasesTraducoes';
import { useGrupos } from '@/data/gruposHome';
import { useHobbies } from '@/data/hobbiesEstado';
import {
  adiarBloqueio,
  aplicarBloqueioAdiado,
  irParaInicioDoCelular,
  ligarCheckin,
  marcarLiberacao,
  pausaDepoisDeUsar,
  perguntaTempoNoApp,
  regraDaPausa,
  registrarDesfecho,
  registrarResistencia,
  useBloqueio,
  useExplicarBloqueio,
  useTemposFixos,
} from '@/data/pausa';
import type { DesfechoPausa } from '@/data/banco';
import { registrar } from '@/data/piloto';
import { registrarAbertura } from '@/data/aberturasFrequentes';
import { appPorId } from '@/data/apps';
import { respostasSalvas } from '@/data/onboarding';
import { seguirParaOApp } from '@/data/vigia';
import { useIdioma } from '@/i18n';
import { duration, easing, spaceFixo as space, useTema } from '@/theme';

import IconeEscrever from '../../assets/home/icone-escrever.svg';
import PessoaPensando from '../../assets/home/pessoa-pensando.svg';

const nativo = Platform.OS !== 'web';
const curva = Easing.bezier(...easing.standard);

/** Boneco do check-in e o centro da cabeça dele (os mesmos da Home, Figma 665:8412). */
const PESSOA = { largura: 151, altura: 155 };
const CABECA = { x: 79, y: 37 };
/** "Leve a emoção até aqui ↓": 22 + 10 + 22 px, 10 px acima do boneco. */
const ALTURA_INSTRUCAO = 64;
/** O "?" cresce de 84 para 161 px antes das emoções aparecerem (Figma 638:5347). */
const ESCALA_PERGUNTA = 161 / 84;
/** Opacidade das emoções enquanto outra está sendo levada até a cabeça (Figma 642:7494). */
const OPACIDADE_FUNDO = 0.2;

/**
 * - pausa: a mensagem, o "?" flutuando e o timer de continuar (Figma 638:4351 → 638:4480)
 * - checkin: o easter egg do "?": as emoções e o boneco (638:5433 → 642:8085)
 * - emocao: a emoção registrada (642:8276)
 * - naoAbri: depois de "Dessa vez não abro"
 * - tempo: "Quanto tempo você precisa nesse app?"
 * - hobbies: a roda de hobbies do botão "Hobbies" (162:255)
 * - bloqueado: o app foi fechado há pouco com "Dessa vez não abro" e ainda está bloqueado
 */
type Etapa = 'pausa' | 'checkin' | 'emocao' | 'naoAbri' | 'tempo' | 'hobbies' | 'bloqueado';

/** De onde o check-in foi aberto: do "?" da pausa ou da tela de "não abri". */
type Origem = 'pausa' | 'naoAbri';

/**
 * Tela de pausa (Figma: seção "01.1 · PAUSA", 700:7576). Abre antes de um app de um grupo
 * com pausa; a mensagem e o tempo de espera vêm da regra do grupo. O timer de continuar
 * começa quando a tela abre e segue correndo durante o check-in.
 * Parâmetros: `grupo` (id) e/ou `app` (id); sem eles, vale o grupo "Livre". `origem=vigia`:
 * aberta pelo vigia do Android por cima do app (consi://pausa?app=<pacote>…); aí continuar
 * libera o app pelo tempo escolhido e abre o app.
 */
export default function Pausa() {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  const params = useLocalSearchParams<{ grupo?: string; app?: string; origem?: string; bloqueado?: string }>();
  const doVigia = params.origem === 'vigia' && !!params.app;
  const grupos = useGrupos();
  const { grupo } = regraDaPausa(grupos, params);
  const temposFixos = useTemposFixos();
  const nomeApp = (params.app && appPorId(params.app)?.nome) || t('pausa.esseApp');
  const bloqueio = useBloqueio();
  // A explicação do bloqueio só aparece na primeira pausa em que ele vale.
  const explicarBloqueio = useExplicarBloqueio(doVigia && bloqueio.ligado);
  // "Frases filosóficas": uma frase sorteada por pausa (do período do grupo), no lugar da
  // mensagem. Depende do período porque os grupos gravados chegam depois da primeira renderização.
  const periodo = grupo.periodoFilosofico ?? null;
  const fraseOriginal = useMemo(() => sortearFrase(periodo), [periodo]);
  const frase = localizarFrase(fraseOriginal, idioma);
  // A pessoa já estava usando o app (o tempo liberado acabou, ou "Cuidar tempo"): a saída
  // positiva vira "parar por aqui", em vez de "não abrir".
  const [depoisDeUsar, setDepoisDeUsar] = useState(false);
  useEffect(() => {
    let vivo = true;
    pausaDepoisDeUsar(grupo, params.app, doVigia).then((d) => vivo && setDepoisDeUsar(d));
    return () => {
      vivo = false;
    };
  }, [grupo, params.app, doVigia]);

  // Abertura excessiva (issue #14): 3+ pausas do mesmo app na última hora trocam a mensagem
  // por um convite para escrever ou explorar atividades.
  const [abreMuito, setAbreMuito] = useState<{ nome: string; app: string } | null>(null);
  useEffect(() => {
    if (!params.app) return;
    let vivo = true;
    registrarAbertura(params.app).then(async (avisar) => {
      if (!avisar || !vivo) return;
      const { nome } = await respostasSalvas().catch(() => ({ nome: '' }));
      if (!vivo) return;
      setAbreMuito({ nome, app: appPorId(params.app!)?.nome ?? '' });
      registrar('pausa_abre_muito', { via: doVigia ? 'vigia' : 'manual' });
    });
    return () => {
      vivo = false;
    };
    // uma vez por pausa
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const [altura, setAltura] = useState(0);
  const [topoRodape, setTopoRodape] = useState(0);

  const [etapa, setEtapa] = useState<Etapa>(doVigia && params.bloqueado === '1' ? 'bloqueado' : 'pausa');
  useEffect(() => {
    const anuncio = etapa === 'checkin' ? t('pausa.checkinAnuncio')
      : etapa === 'tempo' ? t('pausa.tempoTitulo')
      : etapa === 'hobbies' ? t('pausa.hobbiesAnuncio') : null;
    if (anuncio) AccessibilityInfo.announceForAccessibility(anuncio);
  }, [etapa, t]);
  const [origem, setOrigem] = useState<Origem>('pausa');
  const [jaFezCheckin, setJaFezCheckin] = useState(false);
  const [lugares, setLugares] = useState<LugarArco[]>([]);
  const [selecionada, setSelecionada] = useState<string | null>(null);
  const [arrastando, setArrastando] = useState(false);
  const [soltou, setSoltou] = useState(false);
  // Só depois das emoções aparecerem: o toque que abriu o check-in não pode fechá-lo.
  const [aberto, setAberto] = useState(false);
  const [emocao, setEmocao] = useState<Emocao | null>(null);
  // O check-in vira um momento do Diário: "Quero explorar essa emoção" abre esse momento para escrever.
  const [momentoEm, setMomentoEm] = useState<number | null>(null);
  // O registro do "Dessa vez não abro" desta pausa (para ligar o check-in feito em seguida).
  const resistenciaEm = useRef<Promise<number | null> | null>(null);

  // Roda de hobbies: os hobbies da pessoa, começando pelo do meio.
  const { hobbies } = useHobbies();
  const inicioRoda = Math.floor((hobbies.length - 1) / 2);
  const [hobbyEscolhido, setHobbyEscolhido] = useState<HobbyId | null>(null);
  const hobbyRoda = hobbyEscolhido && hobbies.includes(hobbyEscolhido) ? hobbyEscolhido : hobbies[inicioRoda];

  // Transições da pausa para o check-in
  const [titulo] = useState(() => new Animated.Value(1));
  const [pergunta] = useState(() => new Animated.Value(0));
  const [nuvem] = useState(() => new Animated.Value(0));
  const [rodape] = useState(() => new Animated.Value(1));
  const [pessoa] = useState(() => new Animated.Value(0));
  const [aproximacao] = useState(() => new Animated.Value(0));

  const topoPessoa = altura - bottom - space[8] - PESSOA.altura;
  const cabeca = { x: (width - PESSOA.largura) / 2 + CABECA.x, y: topoPessoa + CABECA.y };
  const comRodape = origem === 'pausa';

  // ─── Saídas ───────────────────────────────────────────────────────────────
  // Pausa do vigia: libera o app e volta para ele, deixando o Consi na Home por trás.
  // Como a pausa terminou (uma vez por pausa), para as Reflexões da Home.
  const desfechoGravado = useRef(false);
  const gravarDesfecho = (desfecho: DesfechoPausa, minutos?: number) => {
    if (desfechoGravado.current) return;
    desfechoGravado.current = true;
    void registrarDesfecho({ grupo: grupo.id, app: params.app, desfecho, checkinEm: momentoEm ?? undefined, minutos });
  };
  const irParaOApp = (minutos: number) => {
    registrar('pausa_seguiu', { via: doVigia ? 'vigia' : 'manual', minutos });
    gravarDesfecho('abriu', minutos);
    if (doVigia && seguirParaOApp(params.app, minutos)) {
      marcarLiberacao(params.app, minutos);
      router.dismissTo('/');
    }
    else router.back();
  };
  // Com um tempo fixo para o app (Ajustes → Grupos de aplicativos), não pergunta: já abre por ele.
  const tempoFixo = params.app ? temposFixos[params.app] : undefined;
  const continuar = () =>
    tempoFixo ? irParaOApp(tempoFixo) : perguntaTempoNoApp(grupo) ? setEtapa('tempo') : irParaOApp(0);
  // "Diário" abre direto um novo momento (escolher a emoção e escrever) por cima da pausa: o voltar
  // do sistema volta para a pausa, que segue guardando o app (issue #33).
  // Com o aviso de abertura excessiva, o momento já começa com o app como contexto.
  const escreverNoDiario = () => {
    gravarDesfecho('diario');
    return abreMuito
      ? router.push({ pathname: '/diario/novo', params: { pergunta: t('pausa.perguntaDiario', { app: abreMuito.app || t('pausa.esseApp') }) } })
      : router.push('/diario/novo');
  };
  // Abre o momento do check-in no Diário para escrever (por cima da pausa, como o Diário).
  const explorarEmocao = () =>
    router.push({
      pathname: '/diario/novo',
      params: momentoEm ? { em: String(momentoEm) } : { emocao: emocao?.id ?? '' },
    });
  const abrirHobbies = () => {
    setHobbyEscolhido(null);
    setEtapa('hobbies');
  };
  // Explorar um hobby no lugar do app também é não abrir: vira "não abriu … e explorou Música".
  const explorarHobby = () => {
    registrar('pausa_hobby', { via: doVigia ? 'vigia' : 'manual' });
    gravarDesfecho('hobby');
    // o bloqueio tiraria o Consi da frente: fica para quando a pessoa sair do Consi
    if (doVigia) adiarBloqueio(params.app);
    registrarResistencia({
      grupo: grupo.id,
      app: params.app,
      depoisDeUsar,
      hobby: hobbyRoda,
      checkinEm: momentoEm ?? undefined,
    });
    // A pausa é um modal por cima das abas: um push para a aba Hobbies acontecia por trás dele e
    // nada aparecia. Fecha a pausa e abre os Hobbies no hobby escolhido (sugestões de Para você).
    router.dismissTo({ pathname: '/hobbies', params: { hobby: hobbyRoda } });
  };
  const naoAbro = () => {
    registrar('pausa_nao_abri', { via: doVigia ? 'vigia' : 'manual' });
    gravarDesfecho('naoAbriu');
    // O app fica fechado por alguns minutos (Ajustes → Pausa e lembretes). O bloqueio nativo tira
    // o Consi da frente, então só vale quando a tela de "não abri" e o check-in terminarem.
    if (doVigia) adiarBloqueio(params.app);
    // Um check-in já feito nesta pausa entra junto; um feito depois é ligado em `soltar`.
    resistenciaEm.current = registrarResistencia({
      grupo: grupo.id,
      app: params.app,
      depoisDeUsar,
      checkinEm: momentoEm ?? undefined,
    });
    setEtapa('naoAbri');
  };
  // Fim da pausa sem abrir o app. Aberta pelo vigia, volta para a tela inicial do celular (a pessoa
  // estava indo para outro app, não para o Consi); o Consi fica na Home por trás.
  const sumir = useCallback(() => {
    if (doVigia) {
      // o bloqueio guardado já leva para a tela inicial; sem ele, vai por aqui
      void aplicarBloqueioAdiado().then((havia) => {
        if (!havia) irParaInicioDoCelular();
      });
    }
    router.dismissTo('/');
  }, [doVigia]);

  // ─── Check-in ─────────────────────────────────────────────────────────────
  const abrirCheckin = (de: Origem) => {
    const topoArea = top + space[16];
    const fundoArea = de === 'pausa' ? topoRodape - space[16] : topoPessoa - ALTURA_INSTRUCAO;
    setLugares(espalharLugares(principais.length, width, topoArea, fundoArea));
    setOrigem(de);
    setSelecionada(null);
    setArrastando(false);
    setSoltou(false);
    setAberto(false);
    aproximacao.setValue(0);
    setJaFezCheckin(true);
    setEtapa('checkin');

    const aparecerNuvem = Animated.parallel([
      Animated.timing(nuvem, { toValue: 1, duration: 700, easing: curva, useNativeDriver: nativo }),
      Animated.timing(rodape, { toValue: 1, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
    ]);
    if (de === 'pausa') {
      // o título sai, o "?" cresce e os botões ficam em 50% (638:5347); depois vêm as emoções
      Animated.sequence([
        Animated.parallel([
          Animated.timing(titulo, { toValue: 0, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
          Animated.timing(pergunta, { toValue: 1, duration: 450, easing: curva, useNativeDriver: nativo }),
          Animated.timing(rodape, { toValue: 0.5, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
        ]),
        Animated.parallel([
          aparecerNuvem,
          Animated.timing(pergunta, { toValue: 2, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
        ]),
      ]).start(() => setAberto(true));
    } else {
      pessoa.setValue(0);
      Animated.parallel([
        aparecerNuvem,
        Animated.timing(pessoa, { toValue: 1, duration: 700, easing: curva, useNativeDriver: nativo }),
      ]).start(() => setAberto(true));
    }
  };

  const fecharCheckin = useCallback(() => {
    setAberto(false);
    Animated.parallel([
      Animated.timing(nuvem, { toValue: 0, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
      Animated.timing(pessoa, { toValue: 0, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
    ]).start(() => {
      setEtapa(origem);
      if (origem === 'pausa') {
        Animated.parallel([
          Animated.timing(titulo, { toValue: 1, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
          Animated.timing(pergunta, { toValue: 0, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
          Animated.timing(rodape, { toValue: 1, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
        ]).start();
      }
    });
  }, [nuvem, pessoa, titulo, pergunta, rodape, origem]);

  // Na pausa, os botões saem e o boneco entra quando uma emoção começa a ser arrastada (642:7494).
  useEffect(() => {
    if (etapa !== 'checkin' || origem !== 'pausa' || !aberto) return;
    const levando = arrastando || soltou;
    Animated.parallel([
      Animated.timing(rodape, { toValue: levando ? 0 : 1, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
      Animated.timing(pessoa, { toValue: levando ? 1 : 0, duration: duration.slow, easing: curva, useNativeDriver: nativo }),
    ]).start();
  }, [arrastando, soltou, etapa, origem, aberto, rodape, pessoa]);

  const soltar = (e: Emocao) => {
    setSoltou(true);
    setArrastando(false);
    const registro = resistenciaEm.current;
    Promise.all([salvarEmocao(e.id, 'pausa'), new Promise((resolve) => setTimeout(resolve, 700))]).then(([hoje]) => {
      const em = hoje[0]?.em ?? null;
      setMomentoEm(em);
      // Check-in depois do "não abro": vira "não abriu … e se sentiu X".
      if (registro) registro.then((r) => ligarCheckin(r, em));
      setEmocao(e);
      setEtapa('emocao');
    }).catch(() => {
      setSoltou(false);
      Alert.alert(t('diario.erroSalvar'));
    });
  };

  const voltarDaEmocao = useCallback(() => {
    // volta para a pausa já com o timer em dia; da tela de "não abri", fecha
    if (origem === 'naoAbri') return sumir();
    titulo.setValue(1);
    pergunta.setValue(0);
    rodape.setValue(1);
    nuvem.setValue(0);
    pessoa.setValue(0);
    setEtapa('pausa');
  }, [origem, sumir, titulo, pergunta, rodape, nuvem, pessoa]);

  // Android: o voltar desfaz um passo em vez de fechar a pausa.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (etapa === 'checkin' && aberto && !soltou) fecharCheckin();
      else if (etapa === 'emocao') voltarDaEmocao();
      else if (etapa === 'tempo' || etapa === 'hobbies') setEtapa('pausa');
      else if (etapa === 'bloqueado') sumir();
      return etapa !== 'pausa' && etapa !== 'naoAbri';
    });
    return () => sub.remove();
  }, [etapa, aberto, soltou, fecharCheckin, voltarDaEmocao, sumir]);

  const medir = (ev: LayoutChangeEvent) => setAltura(ev.nativeEvent.layout.height);
  const medirRodape = (ev: LayoutChangeEvent) => setTopoRodape(ev.nativeEvent.layout.y);

  const botaoTimer = (
    <BotaoTimer
      duracaoMs={grupo.pausaSegundos * 1000}
      variante={jaFezCheckin ? 'abrir' : 'continuar'}
      onContinuar={continuar}
    />
  );

  return (
    <View style={[styles.tela, { backgroundColor: cores.bg.base }]} onLayout={medir}>
      <FundoGranulado contexto="home" />
      {etapa === 'pausa' || etapa === 'checkin' ? (
        <>
          {/* Toque fora das emoções: volta para onde estava */}
          {etapa === 'checkin' ? (
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={aberto && !soltou ? fecharCheckin : undefined}
              accessibilityRole="button"
              accessibilityLabel={t('home.fecharEscolhaEmocao')}
            />
          ) : null}

          {/* Mensagem e "?" (some no check-in) */}
          {etapa === 'pausa' || origem === 'pausa' ? (
            <View
              style={[styles.centro, { paddingTop: top }]}
              pointerEvents={etapa === 'pausa' ? 'box-none' : 'none'}
            >
              <Animated.View style={{ opacity: titulo }}>
                <Texto estilo="Títulos/Médio" style={styles.textoCentro}>
                  {abreMuito
                    ? t(abreMuito.nome ? 'pausa.abreMuitoNome' : 'pausa.abreMuito', { nome: abreMuito.nome, app: abreMuito.app || t('pausa.esseApp') })
                    : grupo.mensagemFilosofica
                      ? frase.texto
                      : grupo.mensagem}
                </Texto>
                {abreMuito ? (
                  <Texto estilo="Texto/Médio" cor={cores.text.secondary} style={[styles.textoCentro, styles.autor]}>
                    {t('pausa.convite')}
                  </Texto>
                ) : grupo.mensagemFilosofica ? (
                  <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} style={[styles.textoCentro, styles.autor]}>
                    {frase.autor}
                  </Texto>
                ) : null}
              </Animated.View>
              <Animated.View
                style={{
                  opacity: pergunta.interpolate({ inputRange: [0, 1, 2], outputRange: [1, 1, 0] }),
                  transform: [
                    {
                      scale: pergunta.interpolate({
                        inputRange: [0, 1, 2],
                        outputRange: [1, ESCALA_PERGUNTA, ESCALA_PERGUNTA * 1.1],
                      }),
                    },
                  ],
                }}
              >
                <Pressable
                  onPress={() => abrirCheckin('pausa')}
                  hitSlop={16}
                  accessibilityRole="button"
                  accessibilityLabel={t('pausa.checkin')}
                >
                  <BalaoEmocao Svg={BalaoVazio} />
                </Pressable>
              </Animated.View>
            </View>
          ) : null}

          {/* Boneco e instrução do check-in */}
          {etapa === 'checkin' ? (
            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: pessoa }]}>
              <Animated.View
                style={[
                  styles.instrucao,
                  {
                    top: topoPessoa - ALTURA_INSTRUCAO,
                    opacity: soltou
                      ? 0
                      : aproximacao.interpolate({ inputRange: [0, 0.6], outputRange: [1, 0], extrapolate: 'clamp' }),
                  },
                ]}
              >
                <Texto estilo="Títulos/Pequeno">{t('home.levarEmocao')}</Texto>
                <Texto estilo="Títulos/Pequeno">↓</Texto>
              </Animated.View>
              <View style={[styles.pessoa, { top: topoPessoa, left: (width - PESSOA.largura) / 2 }]}>
                <PessoaPensando width={PESSOA.largura} height={PESSOA.altura} corTraco={cores.icon.primary} />
              </View>
            </Animated.View>
          ) : null}

          {/* Botões da pausa (no check-in vindo da pausa, continuam até uma emoção ser arrastada) */}
          {comRodape ? (
            <Animated.View
              onLayout={medirRodape}
              pointerEvents={etapa === 'checkin' && (arrastando || soltou) ? 'none' : 'box-none'}
              style={[styles.rodape, { paddingBottom: bottom + space[40], opacity: rodape }]}
            >
              <View style={styles.pilha}>
                <Botao
                  rotulo={t(depoisDeUsar ? 'pausa.suficiente' : 'pausa.naoAbro')}
                  corRotulo={cores.icon.primary}
                  icone={(cor) => <Icone nome="rosto-positivo" cor={cor} />}
                  onPress={naoAbro}
                />
                {/* explica o bloqueio antes da escolha, para ele não pegar ninguém de surpresa */}
                {explicarBloqueio ? (
                  <Texto estilo="Legenda/Pequena" cor={cores.text.secondary} style={styles.textoCentro}>
                    {t('pausa.explicaBloqueio', { app: nomeApp, n: bloqueio.minutos })}
                  </Texto>
                ) : null}
                {botaoTimer}
              </View>
              <View style={styles.dupla}>
                <View style={styles.metade}>
                  <Botao
                    rotulo={t(abreMuito ? 'pausa.atividades' : 'pausa.hobbies')}
                    corRotulo={cores.icon.primary}
                    icone={(cor) => <Icone nome="dado-peao" cor={cor} />}
                    onPress={abrirHobbies}
                  />
                </View>
                <View style={styles.metade}>
                  <Botao
                    rotulo={t(abreMuito ? 'pausa.escrever' : 'pausa.diario')}
                    corRotulo={cores.icon.primary}
                    icone={(cor) => <Icone nome="livro-marcador" cor={cor} />}
                    onPress={escreverNoDiario}
                  />
                </View>
              </View>
            </Animated.View>
          ) : null}

          {/* Emoções */}
          {etapa === 'checkin'
            ? (
                <EscolhaEmocoes
                  lugares={lugares}
                  cabeca={cabeca}
                  aparecer={nuvem}
                  aproximacao={aproximacao}
                  selecionada={selecionada}
                  travado={soltou}
                  opacidade={selecionada && (arrastando || soltou) ? OPACIDADE_FUNDO : 1}
                  onSelecionar={setSelecionada}
                  onArrastando={setArrastando}
                  onSoltar={soltar}
                />
              )
            : null}
        </>
      ) : null}

      {etapa === 'emocao' && emocao ? (
        <EmocaoRegistrada
          emocao={emocao}
          rodape={(apareceu) =>
            origem === 'pausa' ? (
              <View style={styles.pilha}>
                <Botao
                  rotulo={t('pausa.explorarEmocao')}
                  corRotulo={cores.icon.primary}
                  icone={(cor) => <IconeEscrever width={23.91} height={23.22} corTraco={cor} />}
                  onPress={explorarEmocao}
                />
                {botaoTimer}
              </View>
            ) : (
              <View style={styles.pilha}>
                {/* a contagem só começa quando a tela já apareceu inteira */}
                <BotaoContagem inicio={apareceu} onPress={explorarEmocao} onFim={sumir} />
                <Botao rotulo={t('pausa.naoQueroUsar', { app: nomeApp })} estilo="secundario" apagado onPress={sumir} />
              </View>
            )
          }
        />
      ) : null}

      {etapa === 'naoAbri' ? (
        <View style={[styles.cheia, { paddingTop: top, paddingBottom: bottom }]}>
          <NaoAbri depoisDeUsar={depoisDeUsar} onCheckin={() => abrirCheckin('naoAbri')} onFim={sumir} />
        </View>
      ) : null}

      {etapa === 'bloqueado' ? (
        <View style={[styles.cheia, { paddingTop: top, paddingBottom: bottom }]}>
          <PausaBloqueada app={params.app} onInicio={sumir} onConsi={() => router.dismissTo('/')} />
        </View>
      ) : null}

      {etapa === 'tempo' ? (
        <View style={[styles.cheia, { paddingTop: top, paddingBottom: bottom }]}>
          {/* escolher um tempo segue para o app (aberta por dentro do Consi, só fecha a pausa); Sair volta para a Home */}
          <TempoNoApp app={nomeApp} onEscolher={irParaOApp} onSair={sumir} />
        </View>
      ) : null}

      {etapa === 'hobbies' && hobbyRoda ? (
        <Aparecer style={styles.cheia} deslocamento={0}>
          <RodaHobbies hobbies={hobbies} inicial={inicioRoda} escolhido={hobbyRoda} onMudar={setHobbyEscolhido} />
          <View pointerEvents="box-none" style={[styles.rodapeRoda, { paddingBottom: bottom + space[40] }]}>
            <Botao
              rotulo={t('pausa.explorarHobby')}
              corRotulo={cores.icon.primary}
              icone={(cor) => <Icone nome={hobbyInfo(hobbyRoda).icone} cor={cor} />}
              onPress={explorarHobby}
            />
            {/* saída discreta de volta para a pausa (o Figma não tem; no iPhone não há voltar do sistema) */}
            <Botao rotulo={t('pausa.voltar')} estilo="secundario" apagado onPress={() => setEtapa('pausa')} />
          </View>
        </Aparecer>
      ) : null}
    </View>
  );
}

/** Duração do appear-in dos botões (o padrão do Aparecer). */
const DURACAO_RODAPE = 900;

/**
 * Emoção registrada no check-in da pausa (Figma 642:8276): clarão feedback/info, nome e balão.
 * `rodape` recebe o instante (ms desde que a tela abriu) em que os botões terminam de aparecer.
 */
function EmocaoRegistrada({ emocao, rodape }: { emocao: Emocao; rodape: (apareceu: number) => ReactNode }) {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  const { top, bottom } = useSafeAreaInsets();
  const [clarao] = useState(() => new Animated.Value(1));
  const descricao = t('pausa.emocaoRegistrada');
  const fimTexto = fimDoTexto(descricao, 500);

  useEffect(() => {
    Animated.timing(clarao, {
      toValue: 0,
      duration: 500,
      delay: 150,
      easing: Easing.out(Easing.ease),
      useNativeDriver: nativo,
    }).start();
  }, [clarao]);

  return (
    <View style={[styles.cheia, { paddingTop: top }]}>
      <View style={styles.centroEmocao}>
        <View style={styles.textosEmocao}>
          <TextoAnimado texto={nomeDaEmocaoNoIdioma(emocao, idioma)} estilo="Títulos/Grande" atraso={300} />
          <TextoAnimado texto={descricao} estilo="Texto/Médio" atraso={500} />
        </View>
        <Aparecer atraso={400} escalaInicial={0.85} deslocamento={0} duracao={800}>
          <BalaoEmocao Svg={emocao.Svg} Textura={emocao.Textura} circulo={emocao.circulo} tamanho={144} />
        </Aparecer>
      </View>
      <Aparecer
        atraso={fimTexto}
        duracao={DURACAO_RODAPE}
        style={[styles.rodapeEmocao, { paddingBottom: bottom + space[40] }]}
      >
        {rodape(fimTexto + DURACAO_RODAPE)}
      </Aparecer>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: cores.feedback.info, opacity: clarao }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  cheia: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  // Figma: título e "?" com 64 px entre eles, no meio da área acima dos botões
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[64], paddingHorizontal: space[24] },
  textoCentro: { textAlign: 'center' },
  autor: { marginTop: space[12] },
  // Figma: 12 + 16 px nas laterais, 40 px embaixo; 12 px entre os dois primeiros botões e 32 até a dupla
  rodape: { paddingHorizontal: space[12] + space[16], gap: space[32] },
  pilha: { gap: space[12] },
  dupla: { flexDirection: 'row', gap: space[24] },
  metade: { flex: 1 },
  instrucao: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: 10 },
  pessoa: { position: 'absolute', width: PESSOA.largura, height: PESSOA.altura },
  centroEmocao: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[64], paddingHorizontal: space[24] },
  textosEmocao: { alignItems: 'center', gap: 17, maxWidth: 283 },
  rodapeEmocao: { paddingHorizontal: space[12] + space[16] },
  // Figma 162:255: o botão fica 28 px das laterais, sobre a roda
  rodapeRoda: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space[12] + space[16],
    gap: space[12],
  },
});
