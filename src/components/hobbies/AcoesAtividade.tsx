import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import type { AtividadeMinha } from '@/data/catalogo';
import { vibrarSelecao } from '@/data/haptica';
import { useHobbies } from '@/data/hobbiesEstado';
import { pedirNotificacoes } from '@/data/vigia';
import { useIdioma, type Idioma } from '@/i18n';
import { hobbyDetalheMensagens } from '@/i18n/hobbyDetalhe';
import { borderWidth, radius, space, useTema } from '@/theme';

import { Alternancia } from '../Alternancia';
import { Botao } from '../Botao';
import { Filtro } from '../Filtro';
import { Folha, ItemFolha } from '../Folha';
import { Icone } from '../Icone';
import { Texto } from '../Texto';

/** Rotas das telas secundárias dos Hobbies. */
export const irPara = {
  detalhe: (id: string) => router.push({ pathname: '/hobby/detalhe', params: { id } }),
  atualizacoes: (id: string) => router.push({ pathname: '/hobby/detalhe', params: { id, visao: 'atualizacoes' } }),
  conversa: (id: string) => router.push({ pathname: '/hobby/conversa', params: { id } }),
  finalizar: (id: string) => router.push({ pathname: '/hobby/finalizar', params: { id } }),
  compartilhar: (id: string) => router.push({ pathname: '/hobby/compartilhar', params: { id } }),
  editar: () => router.push('/hobby/editar'),
  atividades: (hobby?: string) => router.push({ pathname: '/hobby/atividades', params: hobby ? { hobby } : {} }),
  novoHobby: () => router.push('/hobby/novo'),
  /** Criar do zero: "privada" (+ de Suas atividades) ou "comunidade" (Sugerir atividade). */
  criar: (visibilidade: 'privada' | 'comunidade', hobby?: string) =>
    router.push({ pathname: '/hobby/criar', params: { visibilidade, ...(hobby ? { hobby } : {}) } }),
  editarAtividade: (id: string) => router.push({ pathname: '/hobby/criar', params: { id } }),
};

const HORARIOS = ['08:00', '12:30', '18:00', '20:00', '21:30'];
/** "Toda segunda", "Todo sábado": o rótulo do lembrete semanal. */
const todo = (dia: number, idioma: Idioma) => `${hobbyDetalheMensagens[idioma].todo[dia]} ${hobbyDetalheMensagens[idioma].dias[dia]}`;

/** Próximos 7 dias: "Hoje", "Amanhã" e depois "Sáb 22". */
function proximosDias(idioma: Idioma) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(hoje);
    d.setDate(hoje.getDate() + i);
    const m = hobbyDetalheMensagens[idioma];
    const rotulo = i === 0 ? m.hoje : i === 1 ? m.amanha : `${new Intl.DateTimeFormat(idioma, { weekday: 'short' }).format(d)} ${d.getDate()}`;
    return { rotulo, data: d };
  });
}

/**
 * Menu "•••", confirmação de "Apagar" e "Adicionar à agenda" das atividades — reaproveitados
 * na aba Hobbies, em "Ver tudo" e no detalhe. Devolve as folhas (para renderizar) e as funções.
 */
export function useAcoesAtividade(opcoes?: {
  aoApagar?: (a: AtividadeMinha) => void;
  aoAgendar?: (rotulo: string | null) => void;
}): {
  folhas: ReactNode;
  abrirMenu: (a: AtividadeMinha) => void;
  confirmarApagar: (a: AtividadeMinha) => void;
  abrirAgenda: (a: AtividadeMinha) => void;
} {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const m = hobbyDetalheMensagens[idioma];
  const h = useHobbies();
  const [menu, setMenu] = useState<AtividadeMinha | null>(null);
  const [apagando, setApagando] = useState<AtividadeMinha | null>(null);
  const [agendando, setAgendando] = useState<AtividadeMinha | null>(null);
  // Mantém o conteúdo enquanto a folha anima a saída.
  const [ultimo, setUltimo] = useState<AtividadeMinha | null>(null);
  const [dia, setDia] = useState(1);
  const [hora, setHora] = useState('20:00');
  const dias = proximosDias(idioma);
  const [semanal, setSemanal] = useState(false);

  const abrirMenu = (a: AtividadeMinha) => {
    setUltimo(a);
    setMenu(a);
  };
  const abrirAgenda = (a: AtividadeMinha) => {
    setUltimo(a);
    setSemanal(!!a.lembrete?.semanal);
    setAgendando(a);
  };
  const escolher = (fn: () => void) => {
    vibrarSelecao();
    fn();
  };
  const depoisDoMenu =(fn: () => void) => {
    setMenu(null);
    // espera a folha descer antes de abrir a próxima tela ou folha
    setTimeout(fn, 220);
  };

  const confirmar = () => {
    if (!apagando) return;
    const a = apagando;
    setApagando(null);
    h.apagar(a.id);
    opcoes?.aoApagar?.(a);
  };

  const agendar = () => {
    if (!agendando) return;
    const [hh, mm] = hora.split(':').map(Number);
    const d = new Date(dias[dia].data);
    d.setHours(hh, mm);
    const rotulo = semanal ? `${todo(d.getDay(), idioma)} · ${hora}` : `${dias[dia].rotulo} · ${hora}`;
    h.agendar(agendando.id, { quando: d.getTime(), rotulo, semanal });
    void pedirNotificacoes();
    setAgendando(null);
    opcoes?.aoAgendar?.(rotulo);
  };

  const ativo = ultimo?.status === 'andamento';

  const folhas = (
    <>
      <Folha visivel={!!menu} onFechar={() => setMenu(null)} titulo={ultimo?.titulo}>
        <View>
          <ItemFolha
            rotulo={m.verDetalhes}
            icone={(cor) => <Icone nome="olho" cor={cor} />}
            onPress={() => ultimo && depoisDoMenu(() => irPara.detalhe(ultimo.id))}
          />
          {ultimo?.permissoes.comentarios ? (
            <ItemFolha
              rotulo={m.abrirConversa}
              icone={(cor) => <Icone nome="conversa" cor={cor} />}
              onPress={() => ultimo && depoisDoMenu(() => irPara.conversa(ultimo.id))}
            />
          ) : null}
          {ultimo && h.podeEditar(ultimo) ? (
            <ItemFolha
              rotulo={ultimo.criadaPorMim ? m.editar : m.editarRemix}
              icone={(cor) => <Icone nome="lapis" cor={cor} />}
              onPress={() => depoisDoMenu(() => irPara.editarAtividade(ultimo.id))}
            />
          ) : null}
          <ItemFolha
            rotulo={m.compartilhar}
            icone={(cor) => <Icone nome="compartilhar" cor={cor} />}
            onPress={() => ultimo && depoisDoMenu(() => irPara.compartilhar(ultimo.id))}
          />
          {ativo ? (
            <ItemFolha
              rotulo={ultimo?.lembrete ? `${m.naAgenda} · ${ultimo.lembrete.rotulo}` : m.adicionarAgenda}
              icone={(cor) => <Icone nome="calendario" cor={cor} />}
              onPress={() => ultimo && depoisDoMenu(() => abrirAgenda(ultimo))}
            />
          ) : null}
          {ativo ? (
            <ItemFolha
              rotulo={m.apagarAtividade}
              destrutivo
              icone={(cor) => <Icone nome="lixeira" cor={cor} />}
              onPress={() => ultimo && depoisDoMenu(() => setApagando(ultimo))}
            />
          ) : null}
        </View>
      </Folha>

      <Folha
        visivel={!!apagando}
        onFechar={() => setApagando(null)}
        titulo={m.confirmarApagar}
        descricao={m.apagarDescricao}
      >
        <View style={styles.botoes}>
          <Botao rotulo={m.apagar} estado="erro" onPress={confirmar} />
          <Botao rotulo={m.cancelar} estilo="secundario" onPress={() => setApagando(null)} />
        </View>
      </Folha>

      <Folha visivel={!!agendando} onFechar={() => setAgendando(null)} titulo={m.adicionarAgenda} descricao={ultimo?.titulo}>
        <View style={styles.agenda}>
          {/* Resumo: dia e horário lidos juntos, atualiza a cada toque. */}
          <View
            style={[styles.resumo, { backgroundColor: cores.vidro.suave }]}
            accessibilityLiveRegion="polite"
            accessible
          >
            <Icone nome="calendario" />
            <View style={styles.flex}>
              <Texto estilo="Legenda/Pequena" cor={cores.text.secondary}>
                {m.lembreteEm}
              </Texto>
              <Texto estilo="Títulos/Pequeno">
                {semanal ? `${todo(dias[dia].data.getDay(), idioma)} · ${hora}` : `${dias[dia].rotulo} · ${hora}`}
              </Texto>
            </View>
          </View>
          <View style={styles.grupo}>
            <Texto estilo="Legenda/Pequena" cor={cores.text.secondary}>
              {m.dia}
            </Texto>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {dias.map((d, i) => (
                <Filtro key={d.rotulo} rotulo={d.rotulo} ativo={i === dia} onPress={() => escolher(() => setDia(i))} />
              ))}
            </ScrollView>
          </View>
          <View style={styles.grupo}>
            <Texto estilo="Legenda/Pequena" cor={cores.text.secondary}>
              {m.horario}
            </Texto>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {HORARIOS.map((t) => (
                <Filtro
                  key={t}
                  rotulo={t}
                  ativo={t === hora}
                  onPress={() => escolher(() => setHora(t))}
                  icone={(cor) => <Icone nome="relogio" tamanho={16} cor={cor} />}
                />
              ))}
            </ScrollView>
          </View>
          <View style={styles.linhaRepetir}>
            <View style={styles.flex}>
              <Texto estilo="Texto/Botões e rótulos">{m.repetir}</Texto>
              <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
                {`${todo(dias[dia].data.getDay(), idioma)}, ${m.mesmoHorario}`}
              </Texto>
            </View>
            <Alternancia ligado={semanal} onMudar={setSemanal} rotulo={m.repetir} />
          </View>
          {/* Sincronização: ainda não configurada (pedido de 18/11/2026, Google Agenda depois). */}
          <View style={[styles.sincronizar, { borderColor: cores.border.subtle }]}>
            <Icone nome="calendario" />
            <View style={styles.flex}>
              <Texto estilo="Texto/Botões e rótulos">{m.googleAgenda}</Texto>
              <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
                {m.emBreve}
              </Texto>
            </View>
            <View style={styles.desligado} pointerEvents="none">
              <Alternancia ligado={false} onMudar={() => {}} rotulo={m.sincronizar} />
            </View>
          </View>
          <View style={styles.botoes}>
            <Botao rotulo={m.adicionarLembrete} corRotulo={cores.text['on-primary']} onPress={agendar} />
            {agendando?.lembrete ? (
              <Botao
                rotulo={m.tirarAgenda}
                estilo="secundario"
                onPress={() => {
                  h.agendar(agendando.id, null);
                  setAgendando(null);
                  opcoes?.aoAgendar?.(null);
                }}
              />
            ) : null}
          </View>
        </View>
      </Folha>
    </>
  );

  return { folhas, abrirMenu, confirmarApagar: setApagando, abrirAgenda };
}

const styles = StyleSheet.create({
  botoes: { gap: space[12] },
  agenda: { gap: space[24] },
  grupo: { gap: space[8] },
  resumo: { flexDirection: 'row', alignItems: 'center', gap: space[12], padding: space[16], borderRadius: radius.card },
  chips: { gap: space[8] },
  flex: { flex: 1, minWidth: 0 },
  linhaRepetir: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  sincronizar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    padding: space[16],
    borderRadius: radius.card,
    borderWidth: borderWidth.thin,
    borderStyle: 'dashed',
  },
  desligado: { opacity: 0.5 },
});
