import { addLowPowerModeListener, isLowPowerModeEnabledAsync } from 'expo-battery';
import { useIsFocused } from 'expo-router';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Animated, AppState, Easing, Platform, StyleSheet, View } from 'react-native';

import { mesmoDia } from '@/data/emocoes';
import { useMomentos } from '@/data/momentos';
import { useMovimentoReduzido } from '@/data/preferencias';
import { useTema } from '@/theme';
import { receitaDeFundo, type ContextoFundo, type ReceitaFundo } from '@/theme/fundos';

import { CamadaFundo } from './CamadaFundo';

const nativo = Platform.OS !== 'web';
const TRANSICAO_MS = 1400;

function ouvirEstadoDoApp(atualizar: () => void) {
  const assinatura = AppState.addEventListener('change', atualizar);
  return () => assinatura.remove();
}

const appNaFrente = () => AppState.currentState === 'active';

function useFundo(contexto: ContextoFundo, focado: boolean) {
  const momentos = useMomentos();
  const [agora, setAgora] = useState(() => new Date());
  const appAtivo = useSyncExternalStore(ouvirEstadoDoApp, appNaFrente, () => false);
  const [economia, setEconomia] = useState(nativo);
  const reduzido = useMovimentoReduzido();

  useEffect(() => {
    if (!focado || !appAtivo) return;
    let espera: ReturnType<typeof setTimeout>;
    let montado = true;
    let revisaoEnergia = 0;

    function conferirDia() {
      clearTimeout(espera);
      const hoje = new Date();
      setAgora((antes) => mesmoDia(antes, hoje) ? antes : hoje);
      const amanha = new Date(hoje);
      amanha.setHours(24, 0, 0, 0);
      espera = setTimeout(conferirDia, amanha.getTime() - hoje.getTime());
    }

    function conferirEnergia() {
      if (!nativo) return;
      const revisao = ++revisaoEnergia;
      void isLowPowerModeEnabledAsync().then((ligada) => {
        if (montado && revisao === revisaoEnergia) setEconomia(ligada);
      }).catch(() => {
        if (montado && revisao === revisaoEnergia) setEconomia(true);
      });
    }

    const energia = nativo ? addLowPowerModeListener(({ lowPowerMode }) => {
      revisaoEnergia += 1;
      setEconomia(lowPowerMode);
    }) : undefined;
    espera = setTimeout(conferirDia, 0);
    conferirEnergia();
    return () => {
      montado = false;
      clearTimeout(espera);
      energia?.remove();
    };
  }, [appAtivo, focado]);

  const ultima = momentos[0];
  // o onboarding tem paleta própria; os outros fluxos seguem a emoção do dia
  const segueEmocao = contexto !== 'splash' && contexto !== 'onboarding';
  const emocao = segueEmocao && ultima && mesmoDia(new Date(ultima.em), agora) ? ultima.id : undefined;
  return { receita: receitaDeFundo(contexto, emocao), mover: focado && appAtivo && !reduzido && !economia };
}

export function FundoGranulado({ contexto, grao = true, capturavel = false }: {
  contexto: ContextoFundo;
  grao?: boolean;
  capturavel?: boolean;
}) {
  const focado = useIsFocused();
  const { modo, cores } = useTema();
  const { receita, mover } = useFundo(contexto, focado);
  const [medidas, setMedidas] = useState({ largura: 0, altura: 0 });
  const [paleta, setPaleta] = useState<{ atual: ReceitaFundo; anterior?: ReceitaFundo; modo: typeof modo }>(
    () => ({ atual: receita, modo }),
  );
  const [opacidade] = useState(() => new Animated.Value(1));

  if (paleta.atual !== receita || paleta.modo !== modo || (!mover && paleta.anterior)) {
    setPaleta({ atual: receita, modo, anterior: mover && paleta.modo === modo ? paleta.atual : undefined });
  }

  useEffect(() => {
    if (!paleta.anterior) return;
    opacidade.setValue(1);
    const animacao = Animated.timing(opacidade, {
      toValue: 0,
      duration: TRANSICAO_MS,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: nativo,
    });
    animacao.start(({ finished }) => {
      if (finished) setPaleta((atual) => atual === paleta ? { atual: paleta.atual, modo: paleta.modo } : atual);
    });
    return () => animacao.stop();
  }, [paleta, opacidade]);

  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={styles.fundo}
      onLayout={({ nativeEvent: { layout: { width, height } } }) => {
        setMedidas((antes) => antes.largura === width && antes.altura === height ? antes : { largura: width, altura: height });
      }}
    >
      {medidas.largura > 0 && medidas.altura > 0 ? (
        <>
          <CamadaFundo receita={paleta.atual} modo={modo} mover={mover} grao={grao} capturavel={capturavel} {...medidas} />
          {paleta.anterior ? (
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: opacidade }]}>
              <CamadaFundo receita={paleta.anterior} modo={modo} mover={false} grao={grao} capturavel={capturavel} {...medidas} />
            </Animated.View>
          ) : null}
          <View style={[StyleSheet.absoluteFill, { backgroundColor: cores.bg['gradient-scrim'] }]} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fundo: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
});
