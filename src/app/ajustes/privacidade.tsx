import { router, type Href } from 'expo-router';

import { Ajuste, Divisoria, LinhaLink, SeusDados, TelaAjustes } from '@/components/ajustes';
import { AjustesTravaDiario } from '@/components/ajustes/AjustesTravaDiario';
import { useIdioma } from '@/i18n';

/** Ajustes → Privacidade e dados: o que fica onde, exportar tudo e apagar tudo. */
export default function PaginaPrivacidade() {
  const { t } = useIdioma();
  return (
    <TelaAjustes titulo={t('ajustes.privacidade')}>
      <Ajuste
        titulo={t('ajustes.semConta')}
        icone="cadeado"
        descricao={t('ajustes.semContaDesc')}
      />
      <Divisoria />
      <Ajuste
        titulo={t('ajustes.comunidade')}
        icone="conversa"
        descricao={t('ajustes.privComunidadeDesc')}
      />
      <Divisoria />
      <AjustesTravaDiario />
      <Divisoria />
      <LinhaLink
        titulo={t('ajustes.cuida')}
        icone="olho"
        descricao={t('ajustes.cuidaDesc')}
        onPress={() => router.push('/ajustes/seguranca' as Href)}
      />
      <Divisoria />
      <SeusDados />
    </TelaAjustes>
  );
}
