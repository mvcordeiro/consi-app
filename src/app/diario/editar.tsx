import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Botao, Folha, useAviso } from '@/components';
import { deixarAviso } from '@/components/diario/avisoPendente';
import { EditorMomento } from '@/components/diario/EditarMomento';
import { FundoGranulado } from '@/components/fundo/FundoGranulado';
import { apagarMomento, atualizarMomento, marcadoresUnicos, restaurarMomento, useMomentos } from '@/data/momentos';
import { useIdioma } from '@/i18n';
import { space, useTema } from '@/theme';

/**
 * Editar momento (Figma 760:6339) — a mesma tela de edição para quem chega pela lista ou
 * pela linha do tempo (sempre a partir da entrada aberta, /diario/momento).
 * Salvar volta para a entrada com "Alterações salvas" e Desfazer; Cancelar com alterações
 * pergunta antes de descartar; Apagar pede confirmação e volta para a tela de antes da entrada.
 */
export default function EditarMomento() {
  const { cores } = useTema();
  const { t } = useIdioma();
  const { em } = useLocalSearchParams<{ em: string }>();
  const todos = useMomentos();
  const momento = todos.find((m) => m.em === Number(em));
  const marcadoresUsados = useMemo(() => marcadoresUnicos(todos.flatMap((m) => m.marcadores ?? [])), [todos]);
  const [descartar, setDescartar] = useState(false);
  const [apagar, setApagar] = useState(false);
  const [aviso, mostrarAviso] = useAviso({ comBarra: false });
  const operacao = useRef(false);
  const [ocupado, setOcupado] = useState(false);
  const executar = async (acao: () => Promise<void>) => {
    if (operacao.current) return;
    operacao.current = true;
    setOcupado(true);
    try {
      await acao();
    } catch {
      mostrarAviso(t('diario.erroSalvar'));
    } finally {
      operacao.current = false;
      setOcupado(false);
    }
  };

  if (!momento) {
    return (
      <View style={[styles.tela, { backgroundColor: cores.bg.sunken }]}>
        <FundoGranulado contexto="diario" />
      </View>
    );
  }

  const confirmarApagar = () => executar(async () => {
    setApagar(false);
    await apagarMomento(momento.em);
    deixarAviso({
      titulo: t('diario.apagado'),
      momento,
      desfazer: () => restaurarMomento(momento).catch(() => mostrarAviso(t('diario.erroSalvar'))),
    });
    router.dismiss(2);
  });

  return (
    <View style={[styles.tela, { backgroundColor: cores.bg.sunken }]}>
      <FundoGranulado contexto="diario" />
      <EditorMomento
        key={momento.em}
        momento={momento}
        marcadoresUsados={marcadoresUsados}
        ocupado={ocupado}
        onFechar={(alterado) => {
          if (operacao.current) return;
          if (alterado) setDescartar(true);
          else router.back();
        }}
        onSalvar={(emAntes, mudancas) => executar(async () => {
          const antes = momento;
          await atualizarMomento(emAntes, mudancas);
          const depois = { ...antes, ...mudancas };
          deixarAviso({
            titulo: t('diario.salvoAlteracoes'),
            momento: depois,
            desfazer: () => {
              // volta exatamente ao que era (inclusive o horário)
              atualizarMomento(depois.em, {
                ...antes,
                texto: antes.texto,
                destaques: antes.destaques,
                marcadores: antes.marcadores,
                anexos: antes.anexos,
                editadoEm: antes.editadoEm,
              }).catch(() => mostrarAviso(t('diario.erroSalvar')));
            },
          });
          // se o horário mudou, a entrada aberta acha o momento pelo novo instante (emAtual)
          router.back();
        })}
        onApagar={() => setApagar(true)}
      />
      {aviso}

      <Folha
        visivel={descartar}
        onFechar={() => setDescartar(false)}
        titulo={t('diario.descartarAlteracoes')}
        descricao={t('diario.descartarDescricao')}
      >
        <View style={styles.botoes}>
          <Botao rotulo={t('diario.continuarEditando')} onPress={() => setDescartar(false)} />
          <Botao
            rotulo={t('diario.descartar')}
            estilo="secundario"
            estado="erro"
            onPress={() => {
              setDescartar(false);
              router.back();
            }}
          />
        </View>
      </Folha>

      <Folha
        visivel={apagar}
        onFechar={() => setApagar(false)}
        titulo={t('diario.apagarPergunta')}
        descricao={t('diario.apagarDescricao')}
      >
        <View style={styles.botoes}>
          <Botao rotulo={t('diario.apagar')} estado="erro" onPress={confirmarApagar} />
          <Botao rotulo={t('diario.manter')} estilo="secundario" onPress={() => setApagar(false)} />
        </View>
      </Folha>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  botoes: { gap: space[12] },
});
