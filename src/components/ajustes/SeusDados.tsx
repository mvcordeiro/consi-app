import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Updates from 'expo-updates';
import { useRef, useState } from 'react';
import { DevSettings, View } from 'react-native';

import { apagarTudo } from '@/data/banco';
import { exportarArquivo, limparExportacoes, pastaExportacoes } from '@/data/exportarDados';
import { desligarTrava, destravarComAparelho, useTravaDiario } from '@/data/travaDiario';
import { chaveDia } from '@/data/momentos';
import { useTema } from '@/theme';
import { useIdioma } from '@/i18n';
import { textoAjustes } from './textosLocais';

import { Botao } from '../Botao';
import { Folha } from '../Folha';
import { Texto } from '../Texto';
import { Ajuste } from './Cartao';

export function SeusDados() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const tr = (texto: Parameters<typeof textoAjustes>[1]) => textoAjustes(idioma, texto);
  const [confirmar, setConfirmar] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const operacao = useRef(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const trava = useTravaDiario();

  const executar = async (acao: () => Promise<void>, erro: Parameters<typeof textoAjustes>[1]) => {
    if (operacao.current) return;
    operacao.current = true;
    setOcupado(true);
    setAviso(null);
    try {
      await acao();
    } catch {
      setAviso(tr(erro));
    } finally {
      operacao.current = false;
      setOcupado(false);
    }
  };

  const exportar = () => executar(async () => {
    if (!trava.carregado) return;
    if (trava.trancado && !(await destravarComAparelho(true))) return;
    if (!(await Sharing.isAvailableAsync())) {
      setAviso(tr('Não deu para abrir o compartilhamento neste aparelho.'));
      return;
    }
    limparExportacoes();
    const pasta = pastaExportacoes();
    pasta.create({ idempotent: true, intermediates: true });
    const arquivo = new File(pasta, `consi-meus-dados-${chaveDia(new Date())}.zip`);
    try {
      const indisponiveis = await exportarArquivo(arquivo);
      await Sharing.shareAsync(arquivo.uri, {
        mimeType: 'application/zip',
        dialogTitle: tr('Exportar meus dados'),
        UTI: 'public.zip',
      });
      if (indisponiveis) setAviso(tr('Alguns anexos não estavam disponíveis. O restante está no ZIP.'));
    } catch (erro) {
      if (arquivo.exists) arquivo.delete();
      throw erro;
    }
  }, 'Não deu para exportar agora. Tente de novo.');

  const apagar = () => executar(async () => {
    await apagarTudo();
    limparExportacoes();
    await desligarTrava();
    try {
      await Updates.reloadAsync();
    } catch {
      DevSettings.reload();
    }
  }, 'Não deu para apagar tudo. Tente de novo.');

  const estado = ocupado ? 'desabilitado' : 'normal';
  return (
    <View>
      <Ajuste
        titulo={tr('Guardados neste celular')}
        icone="area-transferencia"
        descricao={tr('Antes de desinstalar, exporte seus registros e anexos em um ZIP. A cópia exportada não tem senha.')}
      >
        <Botao rotulo={tr('Exportar meus dados')} onPress={exportar} estado={estado} disabled={ocupado || !trava.carregado} />
        <Botao rotulo={tr('Apagar tudo')} estilo="secundario" onPress={() => { setAviso(null); setConfirmar(true); }} estado={estado} disabled={ocupado} />
        {aviso && !confirmar ? (
          <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} accessibilityLiveRegion="polite">
            {aviso}
          </Texto>
        ) : null}
      </Ajuste>

      <Folha
        visivel={confirmar}
        onFechar={() => { if (!operacao.current) setConfirmar(false); }}
        titulo={tr('Apagar tudo?')}
        descricao={tr('Seus momentos, áudios, fotos, grupos, hobbies e preferências saem deste celular e não dá para desfazer. Se quiser guardar uma cópia, exporte antes.')}
      >
        <Botao rotulo={tr('Apagar tudo')} onPress={apagar} estado={estado} disabled={ocupado} />
        <Botao rotulo={tr('Cancelar')} estilo="secundario" disabled={ocupado} onPress={() => setConfirmar(false)} />
        {aviso ? (
          <Texto estilo="Texto/Pequeno" cor={cores.text.secondary} accessibilityLiveRegion="polite">
            {aviso}
          </Texto>
        ) : null}
      </Folha>
    </View>
  );
}
