import { useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  gravarLembreteDiario,
  horario,
  lerLembreteDiario,
  temLembreteDiario,
  useLembreteDiario,
  type LembreteDiario,
} from '@/data/lembreteDiario';
import { useIdioma } from '@/i18n';
import { radius, space, useTema } from '@/theme';

import { Alternancia } from '../Alternancia';
import { AvisoSemNotificacoes } from '../AvisoSemNotificacoes';
import { Botao } from '../Botao';
import { Folha } from '../Folha';
import { Icone } from '../Icone';
import { Texto } from '../Texto';
import { textosDiario } from './textos';

/** Passo do horário: de 15 em 15 minutos. */
const PASSO_MIN = 15;

function somarMinutos(l: LembreteDiario, delta: number) {
  const total = (l.hora * 60 + l.minuto + delta + 24 * 60) % (24 * 60);
  return { hora: Math.floor(total / 60), minuto: total % 60 };
}

/**
 * Horário (− 20:00 +, de 15 em 15 min) e os dias da semana (D S T Q Q S S) do lembrete.
 * Usado nos ajustes do Diário e no convite.
 */
function EscolhaHorario({ lembrete, onMudar }: { lembrete: LembreteDiario; onMudar: (m: Partial<LembreteDiario>) => void }) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const texto = textosDiario[idioma];
  const dias = [...lembrete.dias].sort((a, b) => a - b);
  const descricao = dias.length === 7 ? texto.todos : dias.join(',') === '1,2,3,4,5' ? texto.uteis : dias.join(',') === '0,6' ? texto.fimSemana : dias.map((d) => texto.dias[d]).join(', ');
  const alternarDia = (d: number) =>
    onMudar({ dias: lembrete.dias.includes(d) ? lembrete.dias.filter((x) => x !== d) : [...lembrete.dias, d] });
  return (
    <View style={styles.escolha}>
      <View style={styles.horario}>
        <Passo icone="subtrair" rotulo={texto.cedo} onPress={() => onMudar(somarMinutos(lembrete, -PASSO_MIN))} />
        <Texto estilo="Títulos/Médio" style={styles.hora} accessibilityLiveRegion="polite">
          {horario(lembrete)}
        </Texto>
        <Passo icone="adicionar" rotulo={texto.tarde} onPress={() => onMudar(somarMinutos(lembrete, PASSO_MIN))} />
      </View>
      <View style={styles.dias}>
        {texto.letras.map((letra, d) => {
          const ativo = lembrete.dias.includes(d);
          return (
            <Pressable
              key={d}
              onPress={() => alternarDia(d)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: ativo }}
              accessibilityLabel={texto.dias[d]}
              style={({ pressed }) => [
                styles.dia,
                {
                  backgroundColor: ativo ? cores.bg.selected : cores.vidro.base,
                  borderColor: ativo ? 'transparent' : cores.border.focus,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Texto estilo="Texto/Botões e rótulos">{letra}</Texto>
            </Pressable>
          );
        })}
      </View>
      <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
        {dias.length ? `${idioma === 'en' ? 'At' : idioma === 'es' ? 'A las' : 'Às'} ${horario(lembrete)}, ${descricao}.` : texto.escolhaDia}
      </Texto>
    </View>
  );
}

function Passo({ icone, rotulo, onPress }: { icone: 'adicionar' | 'subtrair'; rotulo: string; onPress: () => void }) {
  const { cores } = useTema();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      style={({ pressed }) => [styles.passo, { backgroundColor: cores.vidro.suave, opacity: pressed ? 0.7 : 1 }]}
    >
      <Icone nome={icone} tamanho={16} />
    </Pressable>
  );
}

/** Nos ajustes do Diário (o botão de controles): liga/desliga, horário e dias. Só no APK Android 12+. */
export function AjustesLembreteDiario() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const texto = textosDiario[idioma];
  const l = useLembreteDiario();
  if (!temLembreteDiario) return null;
  const mudar = (m: Partial<LembreteDiario>) => void gravarLembreteDiario({ ...m, perguntado: true });
  return (
    <View style={styles.secao}>
      <View style={styles.linha}>
        <View style={styles.flex}>
          <Texto estilo="Texto/Médio">{texto.pergunta}</Texto>
          <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
            {texto.notificacao}
          </Texto>
        </View>
        <Alternancia rotulo={texto.pergunta} ligado={l.ligado} onMudar={(ligado) => mudar({ ligado })} />
      </View>
      {l.ligado ? <EscolhaHorario lembrete={l} onMudar={mudar} /> : null}
      <AvisoSemNotificacoes ligado={l.ligado} />
    </View>
  );
}

/**
 * Convite, uma vez só, para receber a pergunta do dia (pedido do produto: quem atualizar o app
 * escolhe se quer). Aparece nas abas, nunca por cima da pausa ou do onboarding, um pouco depois
 * de abrir, para não brigar com outros avisos.
 */
export function AvisoLembreteDiario() {
  const segmentos = useSegments();
  const { idioma } = useIdioma();
  const texto = textosDiario[idioma];
  // Só na primeira vez que a pessoa abre o Diário (não na primeira tela do app).
  const nasAbas = (segmentos[0] as string | undefined) === '(abas)' && (segmentos[1] as string | undefined) === 'diario';
  const [visivel, setVisivel] = useState(false);
  const [rascunho, setRascunho] = useState<LembreteDiario | null>(null);

  useEffect(() => {
    if (!temLembreteDiario || !nasAbas || rascunho) return;
    let vivo = true;
    const t = setTimeout(() => {
      lerLembreteDiario().then((l) => {
        if (!vivo || l.perguntado) return;
        setRascunho(l);
        setVisivel(true);
      });
    }, 2500);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [nasAbas, rascunho]);

  if (!rascunho) return null;

  const responder = (ligar: boolean) => {
    setVisivel(false);
    void gravarLembreteDiario({ ...rascunho, ligado: ligar && rascunho.dias.length > 0, perguntado: true });
  };

  return (
    <Folha
      visivel={visivel}
      onFechar={() => responder(false)}
      titulo={texto.convite}
      descricao={texto.conviteDesc}
    >
      <EscolhaHorario lembrete={rascunho} onMudar={(m) => setRascunho({ ...rascunho, ...m })} />
      <View style={styles.botoes}>
        <Botao rotulo={texto.receber} onPress={() => responder(true)} />
        <Botao rotulo={texto.agoraNao} estilo="secundario" apagado onPress={() => responder(false)} />
      </View>
    </Folha>
  );
}

const styles = StyleSheet.create({
  secao: { gap: space[16] },
  linha: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  flex: { flex: 1 },
  escolha: { gap: space[12] },
  horario: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  hora: { minWidth: 72, textAlign: 'center', fontVariant: ['tabular-nums'] },
  passo: { width: 40, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  dias: { flexDirection: 'row', gap: space[8] },
  dia: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botoes: { gap: space[12] },
});
