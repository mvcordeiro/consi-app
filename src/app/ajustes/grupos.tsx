import { router } from 'expo-router';

import { Texto } from '@/components';
import { TelaAjustes } from '@/components/ajustes';
import { Grupos } from '@/components/home/Grupos';
import { useIdioma, type Idioma } from '@/i18n';
import { useTema } from '@/theme';

/**
 * Ajustes → Grupos de aplicativos: a mesma grade de grupos da Home ("Seus aplicativos"), num
 * lugar onde as pessoas procuravam nos testes. Tocar num grupo abre o editor (regra, mensagem,
 * apps e o tempo fixo de cada app); "Criar grupo" fica por último, como na Home.
 */
const INTRO: Record<Idioma, { titulo: string; intro: string }> = {
  'pt-BR': {
    titulo: 'Grupos de aplicativos',
    intro: 'Cada grupo tem uma regra: Cuidar tempo, Apenas pausar ou Não interromper. Toque num grupo para mudar a regra, a mensagem, os apps ou o tempo fixo de cada app.',
  },
  en: {
    titulo: 'App groups',
    intro: 'Each group has a rule: Mind the time, Just pause or Don’t interrupt. Tap a group to change its rule, message, apps or each app’s fixed time.',
  },
  es: {
    titulo: 'Grupos de aplicaciones',
    intro: 'Cada grupo tiene una regla: Cuidar el tiempo, Solo pausar o No interrumpir. Toca un grupo para cambiar la regla, el mensaje, las apps o el tiempo fijo de cada app.',
  },
};

export default function PaginaGrupos() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const texto = INTRO[idioma];
  return (
    <TelaAjustes titulo={texto.titulo}>
      <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
        {texto.intro}
      </Texto>
      <Grupos
        semCabecalho
        onAbrir={(g) => router.push({ pathname: '/grupo/[id]', params: { id: g.id } })}
        onCriar={() => router.push('/grupo/criar')}
      />
    </TelaAjustes>
  );
}
