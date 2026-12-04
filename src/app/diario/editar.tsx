import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Botao, Folha } from '@/components';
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

  if (!momento) {
    return (
      <View style={[styles.tela, { backgroundColor: cores.bg.sunken }]}>
        <FundoGranulado contexto="diario" />
      </View>
    );
  }

  const confirmarApagar = () => {
    setApagar(false);
    const antes = momento;
    apagarMomento(antes.em);
    deixarAviso({ titulo: t('diario.apagado'), momento: antes, desfazer: () => restaurarMomento(antes) });
    // fecha a edição e a entrada (que não existe mais)
    router.dismiss(2);
  };

  return (
    <View style={[styles.tela, { backgroundColor: cores.bg.sunken }]}>
      <FundoGranulado contexto="diario" />
      <EditorMomento
        key={momento.em}
        momento={momento}
        marcadoresUsados={marcadoresUsados}
        onFechar={(alterado) => (alterado ? setDescartar(true) : router.back())}
        onSalvar={(emAntes, mudancas) => {
          const antes = momento;
          atualizarMomento(emAntes, mudancas);
          const depois = { ...antes, ...mudancas };
          deixarAviso({
            titulo: t('diario.salvoAlteracoes'),
            momento: depois,
            desfazer: () => {
              // volta exatamente ao que era (inclusive o horário)
              apagarMomento(depois.em).then(() => restaurarMomento(antes));
            },
          });
          // se o horário mudou, a entrada aberta acha o momento pelo novo instante (emAtual)
          router.back();
        }}
        onApagar={() => setApagar(true)}
      />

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
