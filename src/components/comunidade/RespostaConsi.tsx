import { StyleSheet, View } from 'react-native';

import { useIdioma } from '@/i18n';
import { borderWidth, radius, space, useTema } from '@/theme';

import SimboloConsi from '../../../assets/marca/assinatura-simbolo.svg';
import { Texto } from '../Texto';

/**
 * A resposta oficial como uma mensagem: avatar redondo com o logo do Consi, nome e balão.
 * `titulo` muda o nome em cima do balão (ex.: "Motivo", numa sugestão não publicada).
 */
export function RespostaConsi({ texto, titulo }: { texto: string; titulo?: string }) {
  const { cores } = useTema();
  const { t } = useIdioma();
  titulo ??= t('comunidade.respostaConsi');
  return (
    <View style={styles.linha} accessible accessibilityLabel={`${titulo}: ${texto}`}>
      <View style={[styles.avatar, { backgroundColor: cores.vidro.ativo }]}>
        <SimboloConsi width={18} height={18} corTraco={cores.text.primary} />
      </View>
      <View style={styles.coluna}>
        <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
          {titulo}
        </Texto>
        <View style={[styles.balao, { backgroundColor: cores.vidro.base, borderColor: cores.vidro.borda }]}>
          <Texto>{texto}</Texto>
        </View>
      </View>
    </View>
  );
}

const AVATAR = 36;

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'flex-start', gap: space[12] },
  avatar: { width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2, alignItems: 'center', justifyContent: 'center' },
  coluna: { flex: 1, gap: space[4] },
  // Canto de cima à esquerda reto: o balão "sai" do avatar.
  balao: {
    paddingHorizontal: space[12],
    paddingVertical: space[8] + 2,
    borderRadius: radius.card,
    borderTopLeftRadius: space[4],
    borderWidth: borderWidth.thin,
  },
});
