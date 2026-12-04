import * as Updates from 'expo-updates';
import { useState } from 'react';
import { Platform } from 'react-native';
import { useIdioma } from '@/i18n';
import { textoAjustes } from './textosLocais';

import { Botao } from '../Botao';
import { Ajuste } from './Cartao';

const dataCurta = (d?: Date | null) =>
  d ? `${d.getDate()}/${d.getMonth() + 1} às ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';

/**
 * Ajustes → Sobre: qual atualização do app está rodando e um botão para procurar uma nova na
 * hora. Mostra o erro em texto se a atualização não baixar ou não abrir, para dar para saber
 * por que ela não chegou sem precisar ligar o celular no computador.
 */
export function AtualizacaoApp() {
  const [status, setStatus] = useState<string | null>(null);
  const { idioma } = useIdioma();
  const tr = (texto: Parameters<typeof textoAjustes>[1]) => textoAjustes(idioma, texto);
  const [ocupado, setOcupado] = useState(false);
  if (Platform.OS === 'web' || !Updates.isEnabled) return null;

  const codigo = Updates.updateId ? Updates.updateId.slice(-8) : null;
  const rodando = Updates.isEmbeddedLaunch || !codigo
    ? tr('Rodando a versão que veio no instalador.')
    : idioma === 'en' ? `Running update ${codigo}, from ${Updates.createdAt?.toLocaleString('en') ?? ''}.` : idioma === 'es' ? `Se está usando la actualización ${codigo}, del ${Updates.createdAt?.toLocaleString('es') ?? ''}.` : `Rodando a atualização ${codigo}, de ${dataCurta(Updates.createdAt)}.`;
  const emergencia = Updates.isEmergencyLaunch
    ? idioma === 'en' ? ` The last update failed to open, so the app returned to the installer version: ${Updates.emergencyLaunchReason ?? tr('sem motivo informado')}.` : idioma === 'es' ? ` La última actualización no se abrió y la app volvió a la versión del instalador: ${Updates.emergencyLaunchReason ?? tr('sem motivo informado')}.` : ` A última atualização não abriu e o app voltou para a do instalador: ${Updates.emergencyLaunchReason ?? tr('sem motivo informado')}.`
    : '';

  const procurar = async () => {
    setOcupado(true);
    setStatus(tr('Procurando…'));
    try {
      const r = await Updates.checkForUpdateAsync();
      if (!r.isAvailable) {
        setStatus(tr('Você já está com a atualização mais nova.'));
        return;
      }
      setStatus(tr('Baixando…'));
      await Updates.fetchUpdateAsync();
      setStatus(tr('Pronto. Abrindo de novo…'));
      await Updates.reloadAsync();
    } catch (e) {
      setStatus(`${idioma === 'en' ? 'Something went wrong' : idioma === 'es' ? 'No funcionó' : 'Não deu certo'}: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <Ajuste titulo={tr('Atualização do app')} icone="baixar" descricao={`${rodando}${emergencia}${status ? `\n${status}` : ''}`}>
      <Botao rotulo={tr('Procurar atualização')} estilo="secundario" onPress={() => void procurar()} disabled={ocupado} />
    </Ajuste>
  );
}
