import { useState } from 'react';

import { Divisoria, Personalizar, SecoesInicio, TelaAjustes } from '@/components/ajustes';
import { useIdioma } from '@/i18n';

/** Ajustes → Personalizar: tema, texto, movimento, vibração, aba inicial e seções do Início. */
export default function PaginaPersonalizar() {
  const { t } = useIdioma();
  // Enquanto uma seção do Início é arrastada, a página não rola.
  const [arrastando, setArrastando] = useState(false);
  return (
    <TelaAjustes titulo={t('ajustes.personalizar')} travarRolagem={arrastando}>
      <Personalizar />
      <Divisoria />
      <SecoesInicio onArrastando={setArrastando} />
    </TelaAjustes>
  );
}
