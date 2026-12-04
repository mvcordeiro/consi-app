import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Botao, Tela, Texto } from '@/components';
import { useIdioma, type Idioma } from '@/i18n';
import { useTema } from '@/theme';

const textos = {
  'pt-BR': { titulo: 'Em construção', descricao: 'Essa tela ainda não foi desenhada.', voltar: 'Voltar' },
  en: { titulo: 'Under construction', descricao: 'This screen has not been designed yet.', voltar: 'Back' },
  es: { titulo: 'En construcción', descricao: 'Esta pantalla aún no ha sido diseñada.', voltar: 'Volver' },
} satisfies Record<Idioma, { titulo: string; descricao: string; voltar: string }>;

/**
 * Destino provisório para ações da Home que ainda não têm tela no Figma
 * (Explorar, Ver tudo, conteúdos, grupos, Criar grupo, drop).
 */
export default function EmConstrucaoRota() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const texto = textos[idioma];
  const { titulo } = useLocalSearchParams<{ titulo?: string }>();
  return (
    <Tela rolavel={false} bordas={['top', 'bottom', 'left', 'right']}>
      <View style={styles.centro}>
        <Texto estilo="Títulos/Grande" style={styles.texto}>
          {titulo ?? texto.titulo}
        </Texto>
        <Texto cor={cores.text.secondary} style={styles.texto}>
          {texto.descricao}
        </Texto>
      </View>
      <Botao rotulo={texto.voltar} corRotulo={cores.text.primary} onPress={() => router.back()} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  texto: { textAlign: 'center' },
});
