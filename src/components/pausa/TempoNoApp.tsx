import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { vibrarSucesso } from '@/data/haptica';
import { space } from '@/theme';

import { Aparecer, TextoAnimado, fimDoTexto } from '../animacao';
import { Botao } from '../Botao';
import { RodaTempo, rotuloMinutos } from './RodaTempo';

const TITULO = 'Quanto tempo você precisa?';
/** Valor em que a roda começa. */
const INICIAL = 5;

/**
 * "Quanto tempo você precisa?" depois de continuar na pausa: o título, a roda de duração
 * (issue #37, mesma linguagem da roda de Hobbies) e, embaixo, a confirmação com o valor
 * escolhido por extenso e um "Sair" discreto. Confirmar segue para o app; "Sair" desiste.
 */
export function TempoNoApp({ onEscolher, onSair }: { onEscolher: (minutos: number) => void; onSair: () => void }) {
  const [minutos, setMinutos] = useState(INICIAL);
  const [confirmado, setConfirmado] = useState(false);
  const fimTitulo = fimDoTexto(TITULO, 150);

  const confirmar = () => {
    if (confirmado) return;
    setConfirmado(true);
    vibrarSucesso();
    onEscolher(minutos);
  };

  return (
    <View style={styles.tela}>
      <View style={styles.titulo}>
        <TextoAnimado texto={TITULO} estilo="Títulos/Grande" atraso={150} />
      </View>
      <Aparecer atraso={fimTitulo} deslocamento={0} style={styles.roda}>
        <RodaTempo inicial={INICIAL} onMudar={setMinutos} />
      </Aparecer>
      <Aparecer atraso={fimTitulo + 200} style={styles.rodape}>
        <Botao
          rotulo={`Usar por ${rotuloMinutos(minutos)}`}
          accessibilityLabel={`Abrir o aplicativo por ${rotuloMinutos(minutos)}`}
          onPress={confirmar}
        />
        <Botao rotulo="Sair" estilo="secundario" apagado onPress={onSair} />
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
