import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Botao, CampoTexto, Filtro, Texto } from '@/components';
import { TelaAjustes } from '@/components/comunidade';
import { ehErroNuvem } from '@/data/nuvem/cliente';
import {
  enviarFeedback,
  infoDoAparelho,
  LIMITES_FEEDBACK,
  TIPOS_FEEDBACK,
  type TipoFeedback,
} from '@/data/nuvem/feedback';
import { useIdioma } from '@/i18n';
import { radius, space, useTema } from '@/theme';


/**
 * Ajustes → Mandar feedback (issue #16). Privado: só a equipe lê, ao contrário das Sugestões.
 * Tipo (algo deu errado, ideia, elogio, outro), texto, print opcional da galeria e, à vista, a
 * versão do app e o aparelho que vão junto.
 */
export default function Feedback() {
  const { t: traduzir } = useIdioma();
  const { cores } = useTema();
  const [tipo, setTipo] = useState<TipoFeedback>('bug');
  const [texto, setTexto] = useState('');
  const [print, setPrint] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const info = infoDoAparelho();

  const t = texto.trim();
  const valido = t.length >= LIMITES_FEEDBACK.textoMin;

  const escolherPrint = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!r.canceled && r.assets[0]) setPrint(r.assets[0].uri);
  };

  const enviar = async () => {
    if (!valido || enviando) return;
    setEnviando(true);
    setErro(null);
    try {
      await enviarFeedback({ tipo, texto: t, print });
      setEnviado(true);
    } catch (e) {
      setErro(traduzir(ehErroNuvem(e, 'offline') ? 'ajustes.feedbackOffline' : ehErroNuvem(e, 'limite-diario') ? 'ajustes.feedbackLimite' : ehErroNuvem(e, 'nao-configurada') ? 'ajustes.feedbackIndisponivel' : 'ajustes.feedbackErro'));
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <TelaAjustes titulo={traduzir('ajustes.feedbackRecebido')} voltar={traduzir('abas.ajustes')} rodape={<Botao rotulo={traduzir('comum.voltar')} onPress={() => router.back()} />}>
        <Texto cor={cores.text.secondary}>{traduzir('ajustes.feedbackObrigado')}</Texto>
      </TelaAjustes>
    );
  }

  return (
    <TelaAjustes
      titulo={traduzir('ajustes.feedback')}
      voltar={traduzir('abas.ajustes')}
      rodape={
        <>
          {erro ? (
            <Texto estilo="Texto/Pequeno" cor={cores.feedback.error} accessibilityLiveRegion="assertive">
              {erro}
            </Texto>
          ) : null}
          <Botao
            rotulo={enviando ? traduzir('ajustes.enviando') : traduzir('ajustes.enviarFeedback')}
            onPress={enviar}
            estado={valido && !enviando ? 'normal' : 'desabilitado'}
            disabled={!valido || enviando}
          />
        </>
      }
    >
      <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
        {traduzir('ajustes.feedbackDescPrivado')}
      </Texto>

      <View style={styles.bloco}>
        <Texto estilo="Títulos/Pequeno">{traduzir('ajustes.feedbackSobre')}</Texto>
        <View style={styles.opcoes} accessibilityRole="radiogroup">
          {TIPOS_FEEDBACK.map((x) => (
            <Filtro key={x} rotulo={traduzir(x === 'bug' ? 'ajustes.feedbackBug' : x === 'ideia' ? 'ajustes.feedbackIdeia' : x === 'elogio' ? 'ajustes.feedbackElogio' : 'ajustes.feedbackOutro')} ativo={tipo === x} onPress={() => setTipo(x)} />
          ))}
        </View>
      </View>

      <CampoTexto
        titulo={traduzir('ajustes.feedbackConte')}
        rotulo={`${texto.length}/${LIMITES_FEEDBACK.textoMax}`}
        placeholder={traduzir(tipo === 'bug' ? 'ajustes.feedbackPlaceholderBug' : 'ajustes.feedbackPlaceholder')}
        value={texto}
        onChangeText={setTexto}
        maxLength={LIMITES_FEEDBACK.textoMax}
        multiline
        alturaMinima={140}
        acessibilidade={traduzir('ajustes.feedbackTexto')}
      />

      <View style={styles.bloco}>
        <Texto estilo="Títulos/Pequeno">{traduzir('ajustes.feedbackPrint')}</Texto>
        {print ? (
          <View style={styles.bloco}>
            <Image
              source={{ uri: print }}
              style={[styles.print, { backgroundColor: cores.bg.raised }]}
              resizeMode="contain"
              accessibilityLabel={traduzir('ajustes.feedbackPrintAnexado')}
            />
            <Botao rotulo={traduzir('ajustes.feedbackRemoverPrint')} estilo="secundario" onPress={() => setPrint(null)} />
          </View>
        ) : (
          <Botao rotulo={traduzir('ajustes.feedbackGaleria')} estilo="secundario" onPress={escolherPrint} />
        )}
      </View>

      <Texto estilo="Texto/Pequeno" cor={cores.text.tertiary}>
        {traduzir('ajustes.feedbackInfo', { versao: info.versao ?? '', sistema: info.sistema, aparelho: info.aparelho ? ` · ${info.aparelho}` : '' })}
      </Texto>
    </TelaAjustes>
  );
}

const styles = StyleSheet.create({
  bloco: { gap: space[8] },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  print: { width: '100%', height: 220, borderRadius: radius.md },
});
