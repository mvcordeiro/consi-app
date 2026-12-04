import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FundoGranulado } from '@/components/fundo/FundoGranulado';
import { Alternancia, Botao, CabecalhoVoltar, Icone, Texto } from '@/components';
import { Aparecer } from '@/components/animacao';
import { definirOcultos, ID_LIVRE, useGrupos } from '@/data/gruposHome';
import { inset, radius, space, useTema } from '@/theme';
import { useIdioma } from '@/i18n';
import { modoGrupo, nomeGrupo, textoGrupo } from '@/components/grupos/textos';

/**
 * Grupos na Home (engrenagem de "Seus aplicativos"; sem design no Figma).
 * Liga e desliga quais grupos aparecem na Home, com o "Controle / Alternância" do DS.
 * O "Livre" (apps acompanhados sem grupo) só entra na lista quando tem algum app.
 */
export default function GruposHome() {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const t = (texto: string) => textoGrupo(idioma, texto);
  const grupos = useGrupos();
  // O "Livre" vazio não aparece (nem na Home).
  const visiveis = grupos.filter((g) => g.id !== ID_LIVRE || g.apps.length > 0);
  const [ocultos, setOcultos] = useState(() => grupos.filter((g) => g.oculto).map((g) => g.id));

  const salvar = () => {
    definirOcultos(ocultos);
    router.back();
  };

  return (
    <SafeAreaView style={[styles.tela, { backgroundColor: cores.bg.base }]} edges={['top', 'bottom', 'left', 'right']}>
      <FundoGranulado contexto="home" />
      <View style={styles.margemTopo}>
        <CabecalhoVoltar rotulo={t('Ajustes')} />
      </View>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Aparecer style={styles.textos}>
          <Texto estilo="Títulos/Grande">{t('Grupos na Home')}</Texto>
          <Texto estilo="Texto/Médio" cor={cores.text.secondary}>
            {t('Escolha quais grupos aparecem em Seus aplicativos. As regras continuam valendo para os grupos escondidos. O grupo Livre aparece quando houver apps fora dos seus grupos.')}
          </Texto>
        </Aparecer>
        <View style={styles.lista}>
          {visiveis.map((g, i) => {
            const livre = g.id === ID_LIVRE;
            const ligado = !ocultos.includes(g.id);
            return (
              <Aparecer key={g.id} atraso={100 + i * 60}>
                <View style={[styles.linha, { backgroundColor: cores.bg.raised }]}>
                  <View style={styles.icone}>
                    <Icone nome={g.icone} tamanho={24} />
                  </View>
                  <View style={styles.flex}>
                    <Texto estilo="Texto/Médio">{nomeGrupo(idioma, g)}</Texto>
                    <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
                      {livre ? `${t('Apps fora dos grupos')} · ${modoGrupo(idioma, g.modo)}` : modoGrupo(idioma, g.modo)}
                    </Texto>
                  </View>
                  <Alternancia
                    ligado={ligado}
                    rotulo={nomeGrupo(idioma, g)}
                    onMudar={(v) => setOcultos((o) => (v ? o.filter((x) => x !== g.id) : [...o, g.id]))}
                  />
                </View>
              </Aparecer>
            );
          })}
        </View>
        <Botao
          rotulo={t('Criar grupo')}
          estilo="secundario"
          icone={(cor) => <Icone nome="adicionar" tamanho={20} cor={cor} />}
          onPress={() => {
            definirOcultos(ocultos);
            router.replace('/grupo/criar');
          }}
        />
      </ScrollView>
      <View style={styles.rodape}>
        <Botao rotulo={t('Salvar')} corRotulo={cores.text['on-primary']} onPress={salvar} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  margemTopo: { paddingHorizontal: inset.md },
  conteudo: { padding: inset.lg, gap: space[32] },
  textos: { gap: space[8] },
  lista: { gap: space[12] },
  linha: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[16],
    paddingHorizontal: inset.md,
    paddingVertical: space[12],
    borderRadius: radius.card,
  },
  icone: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  rodape: { paddingHorizontal: inset.lg, paddingTop: space[12], paddingBottom: space[8] },
});
