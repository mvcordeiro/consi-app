import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useState } from 'react';

import { LinhaLink, ListaLinks, TelaAjustes } from '@/components/ajustes';
import { souAdmin } from '@/data/nuvem/moderacao';
import { temNovidadeNaoVista } from '@/data/nuvem/novidades';
import { useIdioma } from '@/i18n';

const ir = (rota: string) => router.push(rota as Href);

/** Ajustes → Comunidade: Sugestões, Novidades e, para o admin, Moderação. */
export default function PaginaComunidade() {
  const { t } = useIdioma();
  const [novidade, setNovidade] = useState(false);
  const [admin, setAdmin] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let vivo = true;
      temNovidadeNaoVista().then((n) => vivo && setNovidade(n));
      souAdmin().then((a) => vivo && setAdmin(a));
      return () => {
        vivo = false;
      };
    }, []),
  );

  return (
    <TelaAjustes titulo={t('ajustes.comunidade')}>
      <ListaLinks>
        <LinhaLink titulo={t('ajustes.sugestoes')} icone="lampada" descricao={t('ajustes.sugestoesDesc')} onPress={() => ir('/ajustes/sugestoes')} />
        <LinhaLink titulo={t('ajustes.novidades')} icone="balao-festa" descricao={t('ajustes.novidadesDesc')} selo={novidade} onPress={() => ir('/ajustes/novidades')} />
        {/* Em desenvolvimento (Expo Go, web local) sempre aparece; sem sessão de admin, abre o login. */}
        {admin || __DEV__ ? (
          <LinhaLink titulo={t('ajustes.moderacao')} icone="selo" descricao={t('ajustes.moderacaoDesc')} onPress={() => ir('/ajustes/moderacao')} />
        ) : null}
      </ListaLinks>
    </TelaAjustes>
  );
}
