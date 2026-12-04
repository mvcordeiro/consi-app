import { router, type Href } from 'expo-router';
import { useState } from 'react';

import { Botao, CampoTexto, Texto } from '@/components';
import { mensagemErro, TelaAjustes } from '@/components/comunidade';
import { entrarAdmin } from '@/data/nuvem/moderacao';
import { useIdioma } from '@/i18n';
import { useTema } from '@/theme';

/** As rotas index de app/ajustes saem como "…/index" nos tipos gerados; o caminho real é este. */
const ROTA_MODERACAO = '/ajustes/moderacao' as Href;

/**
 * Entrada escondida da moderação (7 toques na versão, em Ajustes → Sobre). E-mail e senha de uma
 * conta criada no painel do Supabase e listada na tabela `admins`; o app nunca cria conta aqui.
 * Uma conta que não é admin sai na hora.
 */
export default function AdminEntrar() {
  const { t, idioma } = useIdioma();
  const { cores } = useTema();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [entrando, setEntrando] = useState(false);
  const pronto = email.includes('@') && senha.length > 0 && !entrando;

  const entrar = async () => {
    if (!pronto) return;
    setEntrando(true);
    setErro(null);
    try {
      if (await entrarAdmin(email, senha)) router.replace(ROTA_MODERACAO);
      else setErro(t('ajustes.adminSemAcesso'));
    } catch (e) {
      setErro(mensagemErro(e, idioma));
    } finally {
      setEntrando(false);
    }
  };

  return (
    <TelaAjustes
      titulo={t('ajustes.moderacao')}
      rodape={
        <>
          {erro ? (
            <Texto estilo="Texto/Pequeno" cor={cores.feedback.error} accessibilityLiveRegion="assertive">
              {erro}
            </Texto>
          ) : null}
          <Botao rotulo={entrando ? t('ajustes.entrando') : t('ajustes.entrar')} onPress={entrar} estado={pronto ? 'normal' : 'desabilitado'} disabled={!pronto} />
        </>
      }
    >
      <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
        {t('ajustes.adminDesc')}
      </Texto>
      <CampoTexto
        titulo={t('ajustes.email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="username"
        acessibilidade={t('ajustes.email')}
      />
      <CampoTexto
        titulo={t('ajustes.senha')}
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={entrar}
        acessibilidade={t('ajustes.senha')}
      />
    </TelaAjustes>
  );
}
