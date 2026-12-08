/**
 * Revelação progressiva da Home (testes 2.1): nas primeiras aberturas do app, abaixo da hero só
 * aparece "Seus aplicativos". Os drops e "Sua semana" chegam a partir da USOS_PARA_REVELAR-ésima
 * abertura, para a primeira impressão não ser uma tela comprida demais.
 * Conta uma abertura por vez que o app é carregado (não a cada volta para a aba Início).
 */
import { useEffect, useState } from 'react';

import { gravarEstado, lerEstado } from './banco';

export const USOS_PARA_REVELAR = 3;
const CHAVE = 'consi:home:usos:v1';

let usos: Promise<number> | null = null;

function contarUso(): Promise<number> {
  usos ??= lerEstado(CHAVE)
    .then((bruto) => {
      const n = (Number(bruto) || 0) + 1;
      gravarEstado(CHAVE, String(n)).catch(() => {});
      return n;
    })
    .catch(() => USOS_PARA_REVELAR);
  return usos;
}

/** `true` quando a segunda dobra da Home (drops, sua semana) já pode aparecer. */
export function useHomeRevelada(): boolean {
  const [revelada, setRevelada] = useState(false);
  useEffect(() => {
    let vivo = true;
    contarUso().then((n) => vivo && setRevelada(n >= USOS_PARA_REVELAR));
    return () => {
      vivo = false;
    };
  }, []);
  return revelada;
}
