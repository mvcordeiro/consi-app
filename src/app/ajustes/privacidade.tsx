import { router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';

import { Alternancia } from '@/components';
import { Ajuste, Divisoria, LinhaLink, SeusDados, TelaAjustes } from '@/components/ajustes';
import { AjustesTravaDiario } from '@/components/ajustes/AjustesTravaDiario';
import { definirColeta, pilotoCarregado } from '@/data/piloto';
import { useIdioma } from '@/i18n';

/** Ajustes → Privacidade e dados: o que fica onde, exportar tudo e apagar tudo. */
export default function PaginaPrivacidade() {
  const { t } = useIdioma();
  const [coleta, setColeta] = useState(true);
  useEffect(() => {
    let vivo = true;
    pilotoCarregado()
      .then((d) => vivo && setColeta(d.coleta))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);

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
      <Ajuste
        titulo={t('ajustes.dadosPiloto')}
        icone="sincronizar-setas"
        descricao={t('ajustes.dadosPilotoDesc')}
      >
        <Alternancia
          rotulo={t('ajustes.enviarDados')}
          ligado={coleta}
          onMudar={(v) => {
            setColeta(v);
            void definirColeta(v);
          }}
        />
      </Ajuste>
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
