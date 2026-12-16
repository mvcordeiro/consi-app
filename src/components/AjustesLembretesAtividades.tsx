import { StyleSheet, View } from 'react-native';

import {
  definirLembretesAtividadesLigados,
  temLembretesAtividades,
  useLembretesAtividadesLigados,
} from '@/data/lembretesAtividades';
import { pedirNotificacoes } from '@/data/vigia';
import { useIdioma } from '@/i18n';
import { space, useTema } from '@/theme';

import { IconeAjuste } from './ajustes/Cartao';
import { Alternancia } from './Alternancia';
import { AvisoSemNotificacoes } from './AvisoSemNotificacoes';
import { Texto } from './Texto';

const textos = {
  'pt-BR': {
    titulo: 'Lembretes de atividades',
    descricao: 'Um aviso no dia e no horário que você marcou em cada atividade, em Adicionar à agenda. Desligado, nenhuma atividade avisa.',
  },
  en: {
    titulo: 'Activity reminders',
    descricao: 'A notification on the day and time you chose for each activity in Add to calendar. When turned off, no activity reminders will be sent.',
  },
  es: {
    titulo: 'Recordatorios de actividades',
    descricao: 'Un aviso el día y a la hora que elegiste para cada actividad en Añadir al calendario. Si los desactivas, no recibirás recordatorios de actividades.',
  },
};

/**
 * Ajustes → Pausa e lembretes: chave geral dos lembretes de atividades (issue #13). Cada
 * lembrete é escolhido na atividade ("Adicionar à agenda"); aqui dá para calar todos de uma vez.
 */
export function AjustesLembretesAtividades() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const texto = textos[idioma];
  const ligados = useLembretesAtividadesLigados();
  if (!temLembretesAtividades) return null;

  return (
    <View style={styles.secao}>
      <View style={styles.linha}>
        <IconeAjuste nome="calendario" />
        <Texto estilo="Títulos/Pequeno" style={styles.flex} accessibilityRole="header">
          {texto.titulo}
        </Texto>
        <Alternancia
          ligado={ligados}
          rotulo={texto.titulo}
          onMudar={async (l) => {
            if (l) await pedirNotificacoes();
            await definirLembretesAtividadesLigados(l);
          }}
        />
      </View>
      <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
        {texto.descricao}
      </Texto>
      <AvisoSemNotificacoes ligado={ligados} />
    </View>
  );
}

const styles = StyleSheet.create({
  secao: { gap: space[8] },
  linha: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  flex: { flex: 1 },
});
