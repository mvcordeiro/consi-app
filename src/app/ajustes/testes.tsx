import { router } from 'expo-router';

import { Botao } from '@/components';
import { Ajuste, TelaAjustes } from '@/components/ajustes';
import { refazerOnboarding } from '@/data/onboarding';
import { useIdioma } from '@/i18n';

/** Ajustes → Para testes (só em desenvolvimento ou para o admin). */
export default function PaginaTestes() {
  const { t } = useIdioma();
  return (
    <TelaAjustes titulo={t('ajustes.testes')}>
      <Ajuste titulo={t('ajustes.atalhos')} icone="martelo" descricao={t('ajustes.atalhosDesc')}>
        <Botao
          rotulo={t('ajustes.refazerOnboarding')}
          onPress={async () => {
            await refazerOnboarding();
            router.replace('/onboarding');
          }}
        />
        <Botao rotulo={t('ajustes.abrirPausa')} estilo="secundario" onPress={() => router.push('/pausa')} />
      </Ajuste>
    </TelaAjustes>
  );
}
