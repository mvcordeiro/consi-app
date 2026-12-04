import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Botao, Icone, Texto } from '@/components';
import { Aparecer, fimDoTexto, TextoAnimado } from '@/components/animacao';
import { BotaoContinuar, TelaOnboarding, useTransicao } from '@/components/onboarding';
import { PontoNotificacao, SetaVoltar, SwitchLigado } from '@/components/onboarding/assets';
import {
  abrirInfoDoApp,
  pedirAcessoUso,
  pedirNotificacoes,
  pedirSobrepor,
  temPausaDeVerdade,
  usePermissoes,
  type Permissoes,
} from '@/data/vigia';
import { useIdioma, type Idioma } from '@/i18n';
import { borderWidth, gap, radius, spaceFixo as space, useCoresSvg, useTema } from '@/theme';

/**
 * F1 · Permissões — o caminho real do Android, uma permissão por vez.
 * Cada cartão diz para que serve e mostra a tela do sistema que vai abrir (com o toque que a
 * pessoa precisa dar). O botão de baixo abre a tela da próxima permissão que falta; ao voltar
 * para o Consi, o cartão vira "Ligado" e o botão passa para a seguinte. "Agora não" pula a
 * permissão da vez (recusar não pode travar o onboarding; dá para ligar depois em Ajustes).
 * Com tudo resolvido, o botão vira Continuar e segue para os apps (que já usam o Acesso de uso
 * para mostrar os mais usados).
 * No navegador e no iPhone não há permissões reais: os cartões só ilustram e o botão segue.
 *
 * Configurações restritas (Android 13+, APK de fora da loja): o Android bloqueia o Acesso de uso
 * até a pessoa liberar em Informações do app → ⋮ → "Permitir configurações restritas". Quando
 * o Consi percebe o bloqueio, o primeiro passo vira esse; e sempre há o atalho "O Android
 * bloqueou?" no cartão do Acesso de uso.
 */
type Chave = 'acessoUso' | 'sobrepor' | 'notificacoes';

const TEXTOS = {
  'pt-BR': {
    titulo: 'O Android pede 3 permissões para o Consi pausar seus apps',
    sub: 'Cada botão abre a tela certa do celular. Ligue a opção e volte para cá.',
    permissoes: [
      { chave: 'acessoUso', titulo: 'Acesso de uso', paraQue: 'Para saber qual app você abriu e quais você mais usa.', botao: 'Abrir Acesso de uso' },
      { chave: 'sobrepor', titulo: 'Sobrepor a outros apps', paraQue: 'Para a pausa aparecer por cima do app, antes dele abrir.', botao: 'Abrir Sobrepor a outros apps' },
      { chave: 'notificacoes', titulo: 'Notificações', paraQue: 'Para os lembretes de tempo e a pausa que chega como aviso.', botao: 'Permitir notificações' },
    ],
    info: 'Abrir informações do Consi', agoraNao: 'Agora não', uso: 'Permitir acesso de uso', notaUso: 'Alguns celulares abrem direto na tela do Consi.',
    sobrepor: 'Permitir sobreposição', notaSobrepor: 'Em alguns celulares o nome é “Aparecer na parte superior”.',
    ligado: 'Ligado', depois: 'Depois, em Ajustes', toque: 'Toque no Consi', voltar: 'Depois, use o voltar do celular.',
    restritas: 'Antes, o Android pede para liberar as configurações restritas, porque o Consi não veio da loja.',
    infoApp: 'Informações do app', permitirRestritas: 'Permitir configurações restritas',
    instrucoes: 'Toque no ⋮ no canto de cima, depois em Permitir configurações restritas e confirme. Depois, use o voltar do celular e abra o Acesso de uso.',
    bloqueio: 'O Android disse que é uma configuração restrita? Abra as informações do Consi, toque no ⋮ e em Permitir configurações restritas.',
    aviso: 'Permitir que o Consi envie notificações?', permitir: 'Permitir', notaAviso: 'Se o aviso não aparecer, abrimos a tela de notificações do Consi.',
  },
  en: {
    titulo: 'Android requires 3 permissions for Consi to pause your apps',
    sub: 'Each button opens the right screen on your phone. Turn on the option and come back here.',
    permissoes: [
      { chave: 'acessoUso', titulo: 'Usage access', paraQue: 'To know which app you opened and which ones you use most.', botao: 'Open usage access' },
      { chave: 'sobrepor', titulo: 'Display over other apps', paraQue: 'To show the pause over the app before it opens.', botao: 'Open display over other apps' },
      { chave: 'notificacoes', titulo: 'Notifications', paraQue: 'For time reminders and pauses delivered as notifications.', botao: 'Allow notifications' },
    ],
    info: 'Open Consi app info', agoraNao: 'Not now', uso: 'Allow usage access', notaUso: 'Some phones open directly to the Consi screen.',
    sobrepor: 'Allow display over other apps', notaSobrepor: 'On some phones this is called “Appear on top”.',
    ligado: 'Enabled', depois: 'Later, in Settings', toque: 'Tap Consi', voltar: 'Then use your phone’s back button.',
    restritas: 'First, Android requires you to allow restricted settings because Consi was not installed from the store.',
    infoApp: 'App info', permitirRestritas: 'Allow restricted settings',
    instrucoes: 'Tap ⋮ in the top corner, then tap Allow restricted settings and confirm. Then use your phone’s back button and open Usage access.',
    bloqueio: 'Did Android say this is a restricted setting? Open Consi app info, tap ⋮ and then Allow restricted settings.',
    aviso: 'Allow Consi to send notifications?', permitir: 'Allow', notaAviso: 'If the prompt does not appear, we will open Consi’s notification settings.',
  },
  es: {
    titulo: 'Android necesita 3 permisos para que Consi pause tus aplicaciones',
    sub: 'Cada botón abre la pantalla correspondiente del teléfono. Activa la opción y vuelve aquí.',
    permissoes: [
      { chave: 'acessoUso', titulo: 'Acceso de uso', paraQue: 'Para saber qué aplicación abriste y cuáles usas más.', botao: 'Abrir acceso de uso' },
      { chave: 'sobrepor', titulo: 'Mostrar sobre otras aplicaciones', paraQue: 'Para mostrar la pausa sobre la aplicación antes de que se abra.', botao: 'Abrir mostrar sobre otras aplicaciones' },
      { chave: 'notificacoes', titulo: 'Notificaciones', paraQue: 'Para los recordatorios de tiempo y las pausas que llegan como avisos.', botao: 'Permitir notificaciones' },
    ],
    info: 'Abrir información de Consi', agoraNao: 'Ahora no', uso: 'Permitir acceso de uso', notaUso: 'Algunos teléfonos abren directamente la pantalla de Consi.',
    sobrepor: 'Permitir mostrar sobre otras aplicaciones', notaSobrepor: 'En algunos teléfonos se llama «Aparecer encima».',
    ligado: 'Activado', depois: 'Después, en Ajustes', toque: 'Toca Consi', voltar: 'Después, usa el botón de volver del teléfono.',
    restritas: 'Primero, Android pide permitir los ajustes restringidos porque Consi no se instaló desde la tienda.',
    infoApp: 'Información de la aplicación', permitirRestritas: 'Permitir ajustes restringidos',
    instrucoes: 'Toca ⋮ en la esquina superior, después Permitir ajustes restringidos y confirma. Luego usa el botón de volver del teléfono y abre Acceso de uso.',
    bloqueio: '¿Android indicó que es un ajuste restringido? Abre la información de Consi, toca ⋮ y luego Permitir ajustes restringidos.',
    aviso: '¿Permitir que Consi envíe notificaciones?', permitir: 'Permitir', notaAviso: 'Si no aparece el aviso, abriremos los ajustes de notificaciones de Consi.',
  },
} satisfies Record<Idioma, { titulo: string; sub: string; permissoes: { chave: Chave; titulo: string; paraQue: string; botao: string }[]; info: string; agoraNao: string; uso: string; notaUso: string; sobrepor: string; notaSobrepor: string; ligado: string; depois: string; toque: string; voltar: string; restritas: string; infoApp: string; permitirRestritas: string; instrucoes: string; bloqueio: string; aviso: string; permitir: string; notaAviso: string }>;

export default function F1Permissoes() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const texto = TEXTOS[idioma];
  const tSub = fimDoTexto(texto.titulo, 150);
  const tPassos = fimDoTexto(texto.sub, tSub);
  const transicao = useTransicao();
  const { permissoes, reler } = usePermissoes();
  const [puladas, setPuladas] = useState<Chave[]>([]);

  const ligada = (c: Chave) => !temPausaDeVerdade || permissoes[c as keyof Permissoes];
  // A próxima permissão a pedir: a primeira que não está ligada nem foi pulada.
  const vez = temPausaDeVerdade ? texto.permissoes.find((p) => !ligada(p.chave) && !puladas.includes(p.chave)) : undefined;

  // Acesso de uso bloqueado pelas configurações restritas: antes, liberar em Informações do app.
  const bloqueada = vez?.chave === 'acessoUso' && permissoes.restritas;

  const seguir = () => transicao.sair(() => router.push('/onboarding/aplicativos'));
  const pedir = async (c: Chave) => {
    if (c === 'acessoUso') pedirAcessoUso();
    else if (c === 'sobrepor') pedirSobrepor();
    else {
      await pedirNotificacoes();
      reler();
    }
  };

  return (
    <TelaOnboarding
      transicao={transicao}
      comTextura={false}
      rolavel
      atrasoRodape={tPassos + 500}
      rodape={
        vez ? (
          <View style={styles.rodape}>
            {bloqueada ? (
              <BotaoContinuar rotulo={texto.info} onPress={abrirInfoDoApp} />
            ) : (
              <BotaoContinuar rotulo={vez.botao} onPress={() => pedir(vez.chave)} />
            )}
            <Botao
              rotulo={texto.agoraNao}
              estilo="secundario"
              apagado
              onPress={() => setPuladas((p) => [...p, vez.chave])}
            />
          </View>
        ) : (
          <BotaoContinuar onPress={seguir} />
        )
      }
    >
      <View style={styles.cabecalho}>
        <TextoAnimado texto={texto.titulo} estilo="Títulos/Médio" atraso={150} />
        <TextoAnimado texto={texto.sub} estilo="Texto/Pequeno" cor={cores.text.link} atraso={tSub} />
      </View>

      <View style={styles.passos}>
        {texto.permissoes.map((p, i) => (
          <Cartao
            key={p.chave}
            ordem={i}
            atraso={tPassos}
            titulo={`${i + 1}. ${p.titulo}`}
            paraQue={p.paraQue}
            estado={
              temPausaDeVerdade && ligada(p.chave)
                ? 'ligada'
                : vez?.chave === p.chave
                  ? 'vez'
                  : puladas.includes(p.chave)
                    ? 'pulada'
                    : 'espera'
            }
          >
            {p.chave === 'acessoUso' && bloqueada ? (
              <Restritas />
            ) : p.chave === 'acessoUso' ? (
              <>
                <TelaDoSistema
                  lista={p.titulo}
                  opcao={texto.uso}
                  nota={texto.notaUso}
                />
                <LinkBloqueio />
              </>
            ) : p.chave === 'sobrepor' ? (
              <TelaDoSistema
                lista={p.titulo}
                opcao={texto.sobrepor}
                nota={texto.notaSobrepor}
              />
            ) : (
              <AvisoDoSistema />
            )}
          </Cartao>
        ))}
      </View>
    </TelaOnboarding>
  );
}

type Estado = 'ligada' | 'vez' | 'pulada' | 'espera';

function Cartao({
  titulo,
  paraQue,
  ordem,
  atraso,
  estado,
  children,
}: {
  titulo: string;
  paraQue: string;
  ordem: number;
  atraso: number;
  estado: Estado;
  children: ReactNode;
}) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const texto = TEXTOS[idioma];
  return (
    <Aparecer atraso={atraso + ordem * 150} deslocamento={16} style={styles.passo}>
      <View style={styles.tituloCartao}>
        <Texto estilo="Títulos/Pequeno" style={styles.flex}>
          {titulo}
        </Texto>
        {estado === 'ligada' ? (
          <View style={styles.linha}>
            <Icone nome="selo" tamanho={16} cor={cores.feedback.success} />
            <Texto estilo="Legenda/Pequena" cor={cores.text.secondary}>
              {texto.ligado}
            </Texto>
          </View>
        ) : estado === 'pulada' ? (
          <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
            {texto.depois}
          </Texto>
        ) : null}
      </View>
      <Texto estilo="Texto/Pequeno" cor={cores.text.link}>
        {paraQue}
      </Texto>
      {/* Só a permissão da vez mostra o caminho; as outras ficam resumidas. */}
      {estado === 'vez' || !temPausaDeVerdade ? (
        <View
          style={[
            styles.cartao,
            { borderColor: estado === 'vez' ? cores.border.focus : cores.icon.primary },
            estado === 'vez' && { borderWidth: borderWidth.thick },
          ]}
        >
          {children}
        </View>
      ) : null}
    </Aparecer>
  );
}

/** A tela de Ajustes do Android que vai abrir: a lista com o Consi e, dentro dele, a chave. */
function TelaDoSistema({ lista, opcao, nota }: { lista: string; opcao: string; nota: string }) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const texto = TEXTOS[idioma];
  const coresSvg = useCoresSvg();
  return (
    <>
      <Voltar rotulo={lista} />
      <View style={styles.item}>
        <View style={styles.comPonto}>
          <Texto estilo="Texto/Pequeno">Consi</Texto>
          <View style={styles.ponto}>
            <PontoNotificacao {...coresSvg} />
          </View>
        </View>
        <Texto estilo="Legenda/Pequena" cor={cores.text.link}>
          {texto.toque}
        </Texto>
      </View>
      <View style={[styles.alternar, { borderColor: cores.vidro.borda }]}>
        <Texto estilo="Texto/Botões e rótulos" style={styles.flex}>
          {opcao}
        </Texto>
        <SwitchLigado {...coresSvg} />
      </View>
      <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
        {nota} {texto.voltar}
      </Texto>
    </>
  );
}

/**
 * Android 13+ com APK de fora da loja: o Acesso de uso aparece cinza ("configuração restrita").
 * Libera em Informações do app → ⋮ (canto de cima) → "Permitir configurações restritas".
 */
function Restritas() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const texto = TEXTOS[idioma];
  const coresSvg = useCoresSvg();
  return (
    <>
      <Texto estilo="Texto/Pequeno">
        {texto.restritas}
      </Texto>
      <View style={styles.linha}>
        <View style={styles.seta}>
          <SetaVoltar {...coresSvg} />
        </View>
        <Texto estilo="Texto/Médio" style={styles.flex}>
          {texto.infoApp}
        </Texto>
        <View style={styles.comPonto}>
          <Texto estilo="Títulos/Pequeno">⋮</Texto>
          <View style={styles.ponto}>
            <PontoNotificacao {...coresSvg} />
          </View>
        </View>
      </View>
      <View style={[styles.alternar, { borderColor: cores.vidro.borda }]}>
        <Texto estilo="Texto/Botões e rótulos" style={styles.flex}>
          {texto.permitirRestritas}
        </Texto>
      </View>
      <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
        {texto.instrucoes}
      </Texto>
    </>
  );
}

/** Atalho para quando o Android mostra o Acesso de uso bloqueado e o Consi não percebeu. */
function LinkBloqueio() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  if (!temPausaDeVerdade) return null;
  return (
    <Pressable onPress={abrirInfoDoApp} accessibilityRole="link" hitSlop={8}>
      <Texto estilo="Legenda/Pequena" cor={cores.text.link} style={styles.sublinhado}>
        {TEXTOS[idioma].bloqueio}
      </Texto>
    </Pressable>
  );
}

/** O aviso do próprio Android (Android 13+) para notificações. */
function AvisoDoSistema() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const texto = TEXTOS[idioma];
  return (
    <>
      <Texto estilo="Texto/Pequeno">{texto.aviso}</Texto>
      <View style={[styles.alternar, { borderColor: cores.vidro.borda, justifyContent: 'center' }]}>
        <Texto estilo="Texto/Botões e rótulos">{texto.permitir}</Texto>
      </View>
      <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
        {texto.notaAviso}
      </Texto>
    </>
  );
}

function Voltar({ rotulo }: { rotulo: string }) {
  const coresSvg = useCoresSvg();
  return (
    <View style={styles.linha}>
      <View style={styles.seta}>
        <SetaVoltar {...coresSvg} />
      </View>
      <Texto estilo="Texto/Médio">{rotulo}</Texto>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sublinhado: { textDecorationLine: 'underline' },
  cabecalho: { gap: gap.default },
  passos: { marginTop: gap.section, gap: gap.section },
  passo: { gap: space[8] },
  tituloCartao: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  rodape: { gap: space[12] },
  cartao: {
    marginTop: space[8],
    borderWidth: borderWidth.thin,
    borderRadius: radius.sm,
    paddingHorizontal: space[12],
    paddingVertical: space[20],
    gap: space[16],
  },
  linha: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  ponto: { position: 'absolute', right: -9, top: 2 },
  seta: { width: 6, height: 12, alignItems: 'center', justifyContent: 'center' },
  item: { paddingHorizontal: space[12], gap: space[4] },
  comPonto: { alignSelf: 'flex-start' },
  alternar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: space[12],
    borderWidth: borderWidth.thin,
    borderRadius: radius.full,
    gap: space[8],
  },
});
