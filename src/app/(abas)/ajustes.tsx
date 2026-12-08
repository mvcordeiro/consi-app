import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Tela, useEspacoBarra } from '@/components';
import { LinhaLink, ListaLinks } from '@/components/ajustes';
import { RodapePiloto } from '@/components/ajustes/RodapePiloto';
import { versaoDoApp } from '@/components/ajustes/Sobre';
import { nuvemConfigurada } from '@/data/nuvem/cliente';
import { souAdmin } from '@/data/nuvem/moderacao';
import { temNovidadeNaoVista } from '@/data/nuvem/novidades';
import { temLembretesDeTela, temPausaDeVerdade } from '@/data/vigia';
import { useIdioma } from '@/i18n';

/** As rotas index de app/ajustes saem como "…/index" nos tipos gerados; os caminhos reais são estes. */
const ir = (rota: string) => router.push(rota as Href);

/**
 * Aba Ajustes (Figma: "📱 APP // Telas do app" → 10 · AJUSTES). Só o índice: uma linha por assunto,
 * direto no fundo, e cada uma abre a sua página. Documentação: docs/ajustes.md.
 */
export default function Ajustes() {
  const { t } = useIdioma();
  const espacoBarra = useEspacoBarra();
  const [novidade, setNovidade] = useState(false);
  const [admin, setAdmin] = useState(false);
  const nuvem = nuvemConfigurada();

  // A cada volta para a aba: ponto de "novo" (Novidades) e se este aparelho é do admin.
  // Nenhuma das duas cria conta anônima.
  useFocusEffect(
    useCallback(() => {
      if (!nuvem) return;
      let vivo = true;
      temNovidadeNaoVista().then((n) => vivo && setNovidade(n));
      souAdmin().then((a) => vivo && setAdmin(a));
      return () => {
        vivo = false;
      };
    }, [nuvem]),
  );

  return (
    <Tela>
      {/* Sem o título "Ajustes": a aba já está marcada na barra de navegação. */}
      <ListaLinks>
        <LinhaLink
          titulo={t('ajustes.personalizar')} icone="pincel"
          descricao={t('ajustes.personalizarDesc')}
          onPress={() => ir('/ajustes/personalizar')}
        />
        <LinhaLink titulo={t('idioma.titulo')} icone="traducao" descricao={t('idioma.descricao')} onPress={() => ir('/ajustes/idioma')} />
        <LinhaLink titulo={t('ajustes.grupos')} icone="blocos" descricao={t('ajustes.gruposDesc')} onPress={() => ir('/ajustes/grupos')} />
        {temPausaDeVerdade || temLembretesDeTela ? (
          <LinhaLink titulo={t('ajustes.pausa')} icone="cronometro" descricao={t('ajustes.pausaDesc')} onPress={() => ir('/ajustes/pausa')} />
        ) : null}
        {nuvem ? (
          <LinhaLink
            titulo={t('ajustes.comunidade')} icone="conversa"
            descricao={t(admin || __DEV__ ? 'ajustes.comunidadeAdminDesc' : 'ajustes.comunidadeDesc')}
            selo={novidade}
            onPress={() => ir('/ajustes/comunidade')}
          />
        ) : null}
        {nuvem ? (
          <LinhaLink titulo={t('ajustes.feedback')} icone="aviao-papel" descricao={t('ajustes.feedbackDesc')} onPress={() => ir('/ajustes/feedback')} />
        ) : null}
        <LinhaLink titulo={t('ajustes.privacidade')} icone="cadeado" descricao={t('ajustes.privacidadeDesc')} onPress={() => ir('/ajustes/privacidade')} />
        <LinhaLink titulo={t('ajustes.sobre')} icone="selo" valor={t('ajustes.versao', { versao: versaoDoApp() })} onPress={() => ir('/ajustes/sobre')} />
        {__DEV__ || admin ? <LinhaLink titulo={t('ajustes.testes')} icone="martelo" descricao={t('ajustes.testesDesc')} onPress={() => ir('/ajustes/testes')} /> : null}
      </ListaLinks>

      {/* Piloto: em que dia dos 7 a pessoa está e, depois, o formulário. */}
      <RodapePiloto />

      {/* A barra de navegação flutua sobre o fim da página. */}
      <View style={{ height: espacoBarra }} />
    </Tela>
  );
}
