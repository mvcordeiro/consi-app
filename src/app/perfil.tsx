import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ImagemLocal } from '@/components/ImagemLocal';

import { Botao, CampoTexto, Texto } from '@/components';
import { TelaAjustes } from '@/components/ajustes';
import { ehErroNuvem, nuvemConfigurada } from '@/data/nuvem/cliente';
import { HANDLE_REGEX, handleDisponivel, liberarHandle, limparHandle, reservarHandle } from '@/data/nuvem/perfis';
import { gravarHandleLocal, removerFotoPerfil, trocarFotoPerfil, useFotoPerfil, useHandle } from '@/data/perfil';
import { useIdioma } from '@/i18n';
import { borderWidth, radius, space, useTema } from '@/theme';

const ESPERA_BUSCA = 500;

const textos = {
  'pt-BR': {
    offline: 'Sem conexão. O @ precisa da internet para ser reservado.', usado: 'Esse @ já é de outra pessoa.',
    erro: 'Não deu para salvar agora. Tente de novo.', dica: 'De 3 a 20 letras minúsculas, números, ponto ou _.',
    invalido: 'Use de 3 a 20 letras minúsculas, números, ponto ou _.', seu: 'Esse é o seu @.',
    conferirErro: 'Não deu para conferir agora. Confira a internet e tente de novo.', disponivel: 'Disponível.', conferindo: 'Conferindo…',
    titulo: 'Seu perfil', voltar: 'Voltar', salvando: 'Salvando…', salvar: 'Salvar', foto: 'Sua foto',
    selfie: 'Tirar uma selfie', galeria: 'Escolher da galeria', remover: 'Remover foto', handle: 'Seu @',
    exemplo: 'ex.: ana.luz', acessibilidade: 'Seu @ no Consi',
    descricao: 'O @ e a foto aparecem quando você conversa nas atividades e no card de compartilhar. A foto fica só neste celular.',
  },
  en: {
    offline: 'No connection. An internet connection is needed to reserve your @.', usado: 'This @ belongs to someone else.',
    erro: 'Could not save right now. Try again.', dica: '3 to 20 lowercase letters, numbers, periods or underscores.',
    invalido: 'Use 3 to 20 lowercase letters, numbers, periods or underscores.', seu: 'This is your @.',
    conferirErro: 'Could not check right now. Check your connection and try again.', disponivel: 'Available.', conferindo: 'Checking…',
    titulo: 'Your profile', voltar: 'Back', salvando: 'Saving…', salvar: 'Save', foto: 'Your photo',
    selfie: 'Take a selfie', galeria: 'Choose from gallery', remover: 'Remove photo', handle: 'Your @',
    exemplo: 'e.g. ana.luz', acessibilidade: 'Your @ on Consi',
    descricao: 'Your @ and photo appear when you chat in activities and on the share card. Your photo stays on this device.',
  },
  es: {
    offline: 'Sin conexión. Necesitas internet para reservar tu @.', usado: 'Este @ pertenece a otra persona.',
    erro: 'No se pudo guardar ahora. Inténtalo de nuevo.', dica: 'De 3 a 20 letras minúsculas, números, puntos o guiones bajos.',
    invalido: 'Usa de 3 a 20 letras minúsculas, números, puntos o guiones bajos.', seu: 'Este es tu @.',
    conferirErro: 'No se pudo comprobar ahora. Revisa tu conexión e inténtalo de nuevo.', disponivel: 'Disponible.', conferindo: 'Comprobando…',
    titulo: 'Tu perfil', voltar: 'Volver', salvando: 'Guardando…', salvar: 'Guardar', foto: 'Tu foto',
    selfie: 'Tomar una selfie', galeria: 'Elegir de la galería', remover: 'Eliminar foto', handle: 'Tu @',
    exemplo: 'p. ej.: ana.luz', acessibilidade: 'Tu @ en Consi',
    descricao: 'Tu @ y tu foto aparecen cuando conversas en las actividades y en la tarjeta para compartir. Tu foto solo queda en este dispositivo.',
  },
} as const;

/**
 * Seu perfil (issue #3), aberto pelo toque na foto do topo: a foto (selfie, galeria ou remover)
 * e o @handle, único entre todos (reservado no Supabase). Handle + foto aparecem nas superfícies
 * sociais: conversas, cards e o "Compartilhar atividade".
 */
export default function Perfil() {
  const { idioma } = useIdioma();
  const copy = textos[idioma];
  const { cores } = useTema();
  const foto = useFotoPerfil();
  const salvo = useHandle();
  // null: ainda não mexeu (mostra o @ salvo).
  const [editado, setTexto] = useState<string | null>(null);
  const texto = editado ?? salvo ?? '';
  // null: conferindo; 'erro': o servidor não respondeu (sem internet, ou a migration 0005 não rodou).
  const [livre, setLivre] = useState<boolean | 'erro' | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const nuvem = nuvemConfigurada();


  const h = limparHandle(texto);
  const valido = HANDLE_REGEX.test(h);
  const mudou = h !== (salvo ?? '');

  useEffect(() => {
    if (!valido || !mudou || !nuvem) return;
    let vivo = true;
    const t = setTimeout(() => {
      handleDisponivel(h)
        .then((d) => vivo && setLivre(d))
        .catch(() => vivo && setLivre('erro'));
    }, ESPERA_BUSCA);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [h, valido, mudou, nuvem]);

  const salvar = async () => {
    setSalvando(true);
    setErro(null);
    try {
      if (h) {
        await reservarHandle(h);
        await gravarHandleLocal(h);
      } else if (salvo) {
        await liberarHandle();
        await gravarHandleLocal(null);
      }
      router.back();
    } catch (e) {
      setErro(
        ehErroNuvem(e, 'offline')
          ? copy.offline
          : (e as Error).message === 'em-uso'
            ? copy.usado
            : copy.erro,
      );
    } finally {
      setSalvando(false);
    }
  };

  const aviso = !texto
    ? copy.dica
    : !valido
      ? copy.invalido
      : !mudou
        ? copy.seu
        : livre === 'erro'
          ? copy.conferirErro
          : livre === false
          ? copy.usado
          : livre
            ? copy.disponivel
            : copy.conferindo;

  const podeSalvar = nuvem && !salvando && mudou && (h === '' || (valido && livre !== false));

  return (
    <TelaAjustes
      titulo={copy.titulo}
      voltar={copy.voltar}
      rodape={
        <>
          {erro ? (
            <Texto estilo="Texto/Pequeno" cor={cores.feedback.error} accessibilityLiveRegion="assertive">
              {erro}
            </Texto>
          ) : null}
          <Botao rotulo={salvando ? copy.salvando : copy.salvar} onPress={() => void salvar()} estado={podeSalvar ? 'normal' : 'desabilitado'} disabled={!podeSalvar} />
        </>
      }
    >
      <View style={styles.foto}>
        <View style={[styles.circulo, { backgroundColor: cores.bg.raised, borderColor: cores.border.subtle }]}>
          {foto ? <ImagemLocal source={{ uri: foto }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel={copy.foto} /> : null}
        </View>
        <View style={styles.acoes}>
          <Botao rotulo={copy.selfie} estilo="secundario" onPress={() => void trocarFotoPerfil('selfie')} />
          <Botao rotulo={copy.galeria} estilo="secundario" onPress={() => void trocarFotoPerfil('galeria')} />
          {foto ? (
            <Pressable onPress={() => void removerFotoPerfil()} accessibilityRole="button" style={styles.remover}>
              <Texto estilo="Texto/Botões e rótulos" cor={cores.feedback.error}>
                {copy.remover}
              </Texto>
            </Pressable>
          ) : null}
        </View>
      </View>

      {nuvem ? (
        <CampoTexto
          titulo={copy.handle}
          rotulo={`${h.length}/20`}
          placeholder={copy.exemplo}
          value={texto}
          onChangeText={(t) => {
            setTexto(t.replace(/^@+/, ''));
            setLivre(null);
          }}
          maxLength={21}
          autoCapitalize="none"
          autoCorrect={false}
          acessibilidade={copy.acessibilidade}
          erro={(texto && !valido) || livre === false ? aviso : undefined}
        />
      ) : null}
      {nuvem && !((texto && !valido) || livre === false) ? (
        <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
          {aviso}
        </Texto>
      ) : null}
      <Texto estilo="Texto/Pequeno" cor={cores.text.tertiary}>
        {copy.descricao}
      </Texto>
    </TelaAjustes>
  );
}

const styles = StyleSheet.create({
  foto: { alignItems: 'center', gap: space[16] },
  circulo: { width: 112, height: 112, borderRadius: radius.full, borderWidth: borderWidth.thin, overflow: 'hidden' },
  acoes: { alignSelf: 'stretch', gap: space[8] },
  remover: { alignSelf: 'center', paddingVertical: space[8] },
});
