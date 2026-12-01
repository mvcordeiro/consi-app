import { StyleSheet } from 'react-native';

import { space } from '@/theme';

import { Aparecer } from './animacao';
import { FotoPerfil } from './FotoPerfil';
import { Marca } from './marca/Marca';

/** Altura do frame "Header" do Figma (82 px, com 20 px em cima e embaixo). */
export const ALTURA_CABECALHO_ABA = 82;

/**
 * Header das abas (Figma 671:5295, Hobbies): marca (espiral + "consi") à esquerda e
 * círculo de perfil de 42 px à direita (tocar abre a folha da foto de perfil).
 */
export function CabecalhoAba() {
  return (
    <Aparecer deslocamento={0} duracao={600} style={styles.cabecalho}>
      <Marca />
      <FotoPerfil tamanho={42} />
    </Aparecer>
  );
}

const styles = StyleSheet.create({
  cabecalho: {
    height: ALTURA_CABECALHO_ABA,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space[20],
  },
});
