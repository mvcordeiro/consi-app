import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Botao, Icone, Texto } from '@/components';
import { Aparecer, fimDoTexto, TextoAnimado } from '@/components/animacao';
import { BotaoContinuar, TelaOnboarding, useTransicao } from '@/components/onboarding';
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
import { borderWidth, gap, radius, spaceFixo as space, useTema } from '@/theme';

/**
 * F1 · Permissões — o caminho real do Android, uma permissão por vez.
 * Cada cartão diz para que serve e, só em texto, o que tocar na tela do sistema (as telas
 * falsas do Android confundiam as pessoas). O botão de baixo abre a tela da próxima permissão que falta; ao voltar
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
    sub: 'O Consi só funciona se perceber quando você abre um app e puder mostrar a pausa por cima dele. Nada sai do seu celular: o uso fica guardado só aqui.',
    permissoes: [
      { chave: 'acessoUso', titulo: 'Acesso de uso', paraQue: 'Serve para o Consi saber qual app você acabou de abrir e mostrar quais você mais usa. Sem ela, a pausa não tem como aparecer na hora certa.', botao: 'Abrir Acesso de uso' },
      { chave: 'sobrepor', titulo: 'Sobrepor a outros apps', paraQue: 'É o que deixa a pausa aparecer por cima do app, antes de ele abrir, para você decidir com calma se quer mesmo entrar.', botao: 'Abrir Sobrepor a outros apps' },
      { chave: 'notificacoes', titulo: 'Notificações', paraQue: 'Para avisar quando o tempo que você combinou acabar e para lembrar do Diário. Você escolhe os lembretes depois, em Ajustes.', botao: 'Permitir notificações' },
    ],
    passos: {
      acessoUso: ['Toque no botão abaixo.', 'Na lista que abrir, toque em Consi (alguns celulares já abrem direto nele).', 'Ligue “Permitir acesso de uso”.', 'Use o voltar do celular para voltar aqui.'],
      sobrepor: ['Toque no botão abaixo.', 'Se aparecer uma lista, toque em Consi.', 'Ligue a opção (em alguns celulares, “Aparecer na parte superior”).', 'Use o voltar do celular para voltar aqui.'],
      notificacoes: ['Toque no botão abaixo.', 'No aviso do Android, toque em Permitir.', 'Se o aviso não aparecer, abrimos a tela de notificações do Consi: ligue e volte.'],
    },
    passosRestritas: ['Como o Consi não veio da loja, o Android bloqueia o Acesso de uso até você liberar.', 'Toque no botão abaixo para abrir as informações do Consi.', 'Toque no ⋮ no canto de cima e em “Permitir configurações restritas”, e confirme.', 'Use o voltar do celular e abra o Acesso de uso.'],
    info: 'Abrir informações do Consi', agoraNao: 'Agora não',
    ligado: 'Ligado', depois: 'Depois, em Ajustes',
    bloqueio: 'O Android disse que é uma configuração restrita? Abra as informações do Consi, toque no ⋮ e em Permitir configurações restritas.',
  },
  en: {
    titulo: 'Android requires 3 permissions for Consi to pause your apps',
    sub: 'Consi only works if it notices when you open an app and can show the pause on top of it. Nothing leaves your phone: usage stays here.',
    permissoes: [
      { chave: 'acessoUso', titulo: 'Usage access', paraQue: 'Lets Consi know which app you just opened and show which ones you use most. Without it, the pause can’t appear at the right moment.', botao: 'Open usage access' },
      { chave: 'sobrepor', titulo: 'Display over other apps', paraQue: 'Lets the pause appear on top of the app, before it opens, so you can calmly decide whether you really want in.', botao: 'Open display over other apps' },
      { chave: 'notificacoes', titulo: 'Notifications', paraQue: 'To let you know when the time you set is up and to remind you of the Journal. You choose reminders later, in Settings.', botao: 'Allow notifications' },
    ],
    passos: {
      acessoUso: ['Tap the button below.', 'In the list, tap Consi (some phones open it directly).', 'Turn on “Allow usage access”.', 'Use your phone’s back button to come back.'],
      sobrepor: ['Tap the button below.', 'If a list appears, tap Consi.', 'Turn the option on (on some phones, “Appear on top”).', 'Use your phone’s back button to come back.'],
      notificacoes: ['Tap the button below.', 'In Android’s prompt, tap Allow.', 'If no prompt appears, we open Consi’s notification settings: turn them on and come back.'],
    },
    passosRestritas: ['Because Consi wasn’t installed from the store, Android blocks Usage access until you allow it.', 'Tap the button below to open Consi’s app info.', 'Tap ⋮ in the top corner, then “Allow restricted settings”, and confirm.', 'Use your phone’s back button and open Usage access.'],
    info: 'Open Consi app info', agoraNao: 'Not now',
    ligado: 'Enabled', depois: 'Later, in Settings',
    bloqueio: 'Did Android say this is a restricted setting? Open Consi app info, tap ⋮ and then Allow restricted settings.',
  },
  es: {
    titulo: 'Android necesita 3 permisos para que Consi pause tus aplicaciones',
    sub: 'Consi solo funciona si nota cuándo abres una aplicación y puede mostrar la pausa encima. Nada sale de tu teléfono: el uso se queda aquí.',
    permissoes: [
      { chave: 'acessoUso', titulo: 'Acceso de uso', paraQue: 'Permite que Consi sepa qué aplicación acabas de abrir y muestre cuáles usas más. Sin él, la pausa no puede aparecer en el momento justo.', botao: 'Abrir acceso de uso' },
      { chave: 'sobrepor', titulo: 'Mostrar sobre otras aplicaciones', paraQue: 'Permite que la pausa aparezca encima de la aplicación, antes de que se abra, para que decidas con calma si de verdad quieres entrar.', botao: 'Abrir mostrar sobre otras aplicaciones' },
      { chave: 'notificacoes', titulo: 'Notificaciones', paraQue: 'Para avisarte cuando termine el tiempo que acordaste y recordarte el Diario. Eliges los recordatorios después, en Ajustes.', botao: 'Permitir notificaciones' },
    ],
    passos: {
      acessoUso: ['Toca el botón de abajo.', 'En la lista, toca Consi (algunos teléfonos lo abren directamente).', 'Activa «Permitir acceso de uso».', 'Usa el botón de volver del teléfono para regresar.'],
      sobrepor: ['Toca el botón de abajo.', 'Si aparece una lista, toca Consi.', 'Activa la opción (en algunos teléfonos, «Aparecer encima»).', 'Usa el botón de volver del teléfono para regresar.'],
      notificacoes: ['Toca el botón de abajo.', 'En el aviso de Android, toca Permitir.', 'Si no aparece el aviso, abrimos los ajustes de notificaciones de Consi: actívalos y vuelve.'],
    },
    passosRestritas: ['Como Consi no se instaló desde la tienda, Android bloquea el Acceso de uso hasta que lo permitas.', 'Toca el botón de abajo para abrir la información de Consi.', 'Toca ⋮ en la esquina superior y «Permitir ajustes restringidos», y confirma.', 'Usa el botón de volver del teléfono y abre Acceso de uso.'],
    info: 'Abrir información de Consi', agoraNao: 'Ahora no',
    ligado: 'Activado', depois: 'Después, en Ajustes',
    bloqueio: '¿Android indicó que es un ajuste restringido? Abre la información de Consi, toca ⋮ y luego Permitir ajustes restringidos.',
  },
} satisfies Record<Idioma, { titulo: string; sub: string; permissoes: { chave: Chave; titulo: string; paraQue: string; botao: string }[]; passos: Record<Chave, string[]>; passosRestritas: string[]; info: string; agoraNao: string; ligado: string; depois: string; bloqueio: string }>;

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
              <Passos itens={texto.passosRestritas} />
            ) : (
              <>
                <Passos itens={texto.passos[p.chave]} />
                {p.chave === 'acessoUso' ? <LinkBloqueio /> : null}
              </>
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

/** Só texto: o que tocar, em ordem. (As telas falsas do Android confundiam as pessoas.) */
function Passos({ itens }: { itens: string[] }) {
  const { cores } = useTema();
  return (
    <>
      {itens.map((item, i) => (
        <View key={item} style={styles.linhaPasso}>
          <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
            {i + 1}.
          </Texto>
          <Texto estilo="Texto/Pequeno" style={styles.flex}>
            {item}
          </Texto>
        </View>
      ))}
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
  linhaPasso: { flexDirection: 'row', gap: space[8] },
});
