import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { vibrarSucesso } from '@/data/haptica';
import { useIdioma } from '@/i18n';
import { space } from '@/theme';

import { Aparecer, TextoAnimado, fimDoTexto } from '../animacao';
import { Botao } from '../Botao';
import { RodaTempo } from './RodaTempo';
/** Valor em que a roda começa. */
const INICIAL = 5;

/**
 * "Quanto tempo você precisa?" depois de continuar na pausa: o título, a roda de duração
 * (issue #37, mesma linguagem da roda de Hobbies) e, embaixo, a confirmação com o valor
 * escolhido por extenso e um "Não quero usar (app) agora" discreto, que desiste.
 */
export function TempoNoApp({ app, onEscolher, onSair }: { app: string; onEscolher: (minutos: number) => void; onSair: () => void }) {
  const { t } = useIdioma();
  const titulo = t('pausa.tempoTitulo');
  const [minutos, setMinutos] = useState(INICIAL);
  const [confirmado, setConfirmado] = useState(false);
  const tempo = t(minutos === 1 ? 'pausa.minuto' : 'pausa.minutos', { n: minutos });
  const fimTitulo = fimDoTexto(titulo, 150);

  const confirmar = () => {
    if (confirmado) return;
    setConfirmado(true);
    vibrarSucesso();
    onEscolher(minutos);
  };

  return (
    <View style={styles.tela}>
      <View style={styles.titulo}>
        <TextoAnimado texto={titulo} estilo="Títulos/Grande" atraso={150} />
      </View>
      <Aparecer atraso={fimTitulo} deslocamento={0} style={styles.roda}>
        <RodaTempo inicial={INICIAL} onMudar={setMinutos} />
      </Aparecer>
      <Aparecer atraso={fimTitulo + 200} style={styles.rodape}>
        <Botao
          rotulo={t('pausa.usarPor', { tempo })}
          accessibilityLabel={t('pausa.abrirPor', { tempo })}
          onPress={confirmar}
        />
        <Botao rotulo={t('pausa.naoQueroUsar', { app })} estilo="secundario" apagado onPress={onSair} />
      </Aparecer>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  titulo: { paddingTop: space[40], paddingHorizontal: space[12] + space[16] },
  roda: { flex: 1 },
  // mesmas margens dos botões da pausa (Figma: 12 + 16 px nas laterais, 40 px embaixo)
  rodape: { paddingHorizontal: space[12] + space[16], paddingBottom: space[40], gap: space[12] },
});
