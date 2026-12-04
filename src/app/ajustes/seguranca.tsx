import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Botao, Icone, Texto, type NomeIcone } from '@/components';
import { TelaAjustes } from '@/components/ajustes';
import { useIdioma } from '@/i18n';
import { borderWidth, radius, space, tipografia, useTema } from '@/theme';

const REPOSITORIO =
  (Constants.expoConfig?.extra as { sobre?: { repositorio?: string } } | undefined)?.sobre?.repositorio ??
  'https://github.com/mvcordeiro/consi-app';


/**
 * Ajustes → Privacidade e dados → Como o Consi cuida de você (issue #17). Linguagem simples,
 * voz neutra e pequenos componentes visuais: resumo em três cartões, o mapa do que fica no
 * celular e do que sai, a lista de permissões, o que o app nunca faz, a revisão de segurança, o
 * que ainda pode melhorar e, no fim, o pedido pronto para a pessoa colar na IA dela.
 */
export default function Seguranca() {
  const { t } = useIdioma();
  const perguntas = [
    { chave: t('seguranca.pergunta1'), resto: t('seguranca.resposta1') },
    { chave: t('seguranca.pergunta2'), resto: t('seguranca.resposta2') },
    { chave: t('seguranca.pergunta3'), resto: t('seguranca.resposta3') },
    { chave: t('seguranca.pergunta4'), resto: t('seguranca.resposta4') },
    { chave: t('seguranca.pergunta5'), resto: t('seguranca.resposta5') },
  ];
  const pedido = [t('seguranca.analise', { repositorio: REPOSITORIO }), t('seguranca.entender'), ...perguntas.map((p, i) => `${i + 1}. ${p.chave} ${p.resto}`), t('seguranca.comprova')].join('\n');
  const { cores } = useTema();
  const [copiado, setCopiado] = useState(false);

  return (
    <TelaAjustes titulo={t('ajustes.cuida')} voltar={t('ajustes.privacidade')}>
      <View style={styles.resumo}>
        <CartaoResumo icone="cadeado" titulo={t('seguranca.celular')} texto={t('seguranca.celularDesc')} />
        <CartaoResumo icone="olho" titulo={t('seguranca.soVoce')} texto={t('seguranca.soVoceDesc')} />
        <CartaoResumo icone="programacao" titulo={t('seguranca.aberto')} texto={t('seguranca.abertoDesc')} />
      </View>

      <Secao icone="lampada" titulo={t('seguranca.comoFeito')}>
        <Paragrafo>{t('seguranca.comoFeitoDesc')}</Paragrafo>
        <Paragrafo>
          {t('seguranca.iaFora')}{' '}
          <Forte>{t('seguranca.iaPrivacidade')}</Forte>
        </Paragrafo>
      </Secao>

      <Secao icone="caderno" titulo={t('seguranca.ficaSai')}>
        <Paragrafo>{t('seguranca.ficaSaiDesc')}</Paragrafo>
        <Caixa tom="sucesso" icone="cadeado" titulo={t('seguranca.fica')}>
          <Item>{t('seguranca.fica1')}</Item>
          <Item>{t('seguranca.fica2')}</Item>
          <Item>{t('seguranca.fica3')}</Item>
          <Item>{t('seguranca.fica4')}</Item>
          <Item>{t('seguranca.fica5')}</Item>
        </Caixa>
        <Caixa tom="info" icone="rede-mundial" titulo={t('seguranca.sai')}>
          <Item rotulo={t('seguranca.sai1')}>{t('seguranca.sai1Desc')}</Item>
          <Item rotulo={t('seguranca.sai2')}>{t('seguranca.sai2Desc')}</Item>
          <Item rotulo="Feedback">{t('seguranca.sai3Desc')}</Item>
          <Item rotulo={t('seguranca.sai4')}>{t('seguranca.sai4Desc')}</Item>
          <Item rotulo={t('ajustes.dadosPiloto')}>{t('seguranca.sai5Desc')}</Item>
          <Item rotulo={t('seguranca.sai6')}>{t('seguranca.sai6Desc')}</Item>
        </Caixa>
        <Paragrafo>
          {t('seguranca.criptografia')}
        </Paragrafo>
      </Secao>

      <Secao icone="excluir" titulo={t('seguranca.nunca')}>
        <View style={styles.chips}>
          {[t('seguranca.nunca1'), t('seguranca.nunca2'), t('seguranca.nunca3'), t('seguranca.nunca4'), t('seguranca.nunca5')].map((c) => (
            <View key={c} style={[styles.chip, { backgroundColor: cores.bg['error-subtle'] }]}>
              <Icone nome="excluir" tamanho={14} cor={cores.text.primary} />
              <Texto estilo="Texto/Botões e rótulos">{c}</Texto>
            </View>
          ))}
        </View>
      </Secao>

      <Secao icone="engrenagem" titulo={t('seguranca.permissoes')}>
        <Permissao icone="relogio" nome={t('seguranca.permissao1')} porque={t('seguranca.permissao1Desc')} />
        <Permissao icone="texto-quadrado" nome={t('seguranca.permissao2')} porque={t('seguranca.permissao2Desc')} />
        <Permissao icone="calendario" nome={t('seguranca.permissao3')} porque={t('seguranca.permissao3Desc')} />
        <Permissao icone="microfone" nome={t('seguranca.permissao4')} porque={t('seguranca.permissao4Desc')} />
        <Permissao icone="sincronizar-setas" nome={t('seguranca.permissao5')} porque={t('seguranca.permissao5Desc')} />
        <Permissao icone="cadeado" nome={t('seguranca.permissao6')} porque={t('seguranca.permissao6Desc')} />
      </Secao>

      <Secao icone="selo" titulo={t('seguranca.revisao')}>
        <View style={[styles.selo, { backgroundColor: cores.bg['success-subtle'] }]}>
          <Icone nome="selo" cor={cores.text.primary} />
          <Texto estilo="Texto/Botões e rótulos" style={styles.flex}>
            {t('seguranca.nenhumProblema')}
          </Texto>
        </View>
        <Paragrafo>
          {t('seguranca.revisaoDesc')}
        </Paragrafo>
      </Secao>

      <Secao icone="lampada" titulo={t('seguranca.melhorar')}>
        <View style={[styles.nota, { borderColor: cores.border.subtle }]}>
          <Item>{t('seguranca.melhorar1')}</Item>
          <Item>{t('seguranca.melhorar2')}</Item>
          <Item>{t('seguranca.melhorar3')}</Item>
        </View>
      </Secao>

      {/* Confira você mesmo */}
      <Secao icone="area-transferencia" titulo={t('seguranca.confira')}>
        <Paragrafo>
          {t('seguranca.confiraDesc')}
        </Paragrafo>
        <View style={[styles.pedido, { backgroundColor: cores.bg.raised, borderColor: cores.border.subtle }]}>
          <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
            {t('seguranca.pedidoTitulo')}
          </Texto>
          <Texto estilo="Texto/Médio">{t('seguranca.analise', { repositorio: REPOSITORIO.replace('https://', '') })}</Texto>
          <Texto estilo="Texto/Médio">{t('seguranca.entender')}</Texto>
          <View style={styles.perguntas}>
            {perguntas.map((p, i) => (
              <View key={p.chave} style={styles.pergunta}>
                <View style={[styles.numero, { backgroundColor: cores.vidro.base }]}>
                  <Texto estilo="Legenda/Pequena">{String(i + 1)}</Texto>
                </View>
                <Texto estilo="Texto/Médio" style={styles.flex}>
                  <Forte>{p.chave}</Forte> {p.resto}
                </Texto>
              </View>
            ))}
          </View>
          <Texto estilo="Texto/Médio">{t('seguranca.comprova')}</Texto>
        </View>
        <Botao
          rotulo={copiado ? t('seguranca.copiado') : t('seguranca.copiar')}
          estado={copiado ? 'sucesso' : 'normal'}
          onPress={async () => {
            await Clipboard.setStringAsync(pedido);
            setCopiado(true);
          }}
        />
        <Botao rotulo={t('seguranca.verCodigo')} estilo="secundario" onPress={() => void Linking.openURL(REPOSITORIO)} />
      </Secao>
    </TelaAjustes>
  );
}

function Secao({ icone, titulo, children }: { icone: NomeIcone; titulo: string; children: ReactNode }) {
  const { cores } = useTema();
  return (
    <View style={styles.secao}>
      <View style={styles.cabecalho}>
        <View style={[styles.iconeSecao, { backgroundColor: cores.bg.raised }]}>
          <Icone nome={icone} tamanho={18} cor={cores.text.primary} />
        </View>
        <Texto estilo="Títulos/Pequeno" accessibilityRole="header" style={styles.flex}>
          {titulo}
        </Texto>
      </View>
      {children}
    </View>
  );
}

function CartaoResumo({ icone, titulo, texto }: { icone: NomeIcone; titulo: string; texto: string }) {
  const { cores } = useTema();
  return (
    <View style={[styles.cartaoResumo, { backgroundColor: cores.bg.raised }]}>
      <View style={[styles.iconeSecao, { backgroundColor: cores.vidro.base }]}>
        <Icone nome={icone} tamanho={18} cor={cores.text.primary} />
      </View>
      <View style={styles.flex}>
        <Texto estilo="Texto/Botões e rótulos">{titulo}</Texto>
        <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
          {texto}
        </Texto>
      </View>
    </View>
  );
}

function Caixa({ tom, icone, titulo, children }: { tom: 'sucesso' | 'info'; icone: NomeIcone; titulo: string; children: ReactNode }) {
  const { cores } = useTema();
  return (
    <View style={[styles.caixa, { backgroundColor: tom === 'sucesso' ? cores.bg['success-subtle'] : cores.bg['info-subtle'] }]}>
      <View style={styles.cabecalho}>
        <Icone nome={icone} tamanho={18} cor={cores.text.primary} />
        <Texto estilo="Texto/Botões e rótulos" style={styles.flex}>
          {titulo}
        </Texto>
      </View>
      <View style={styles.itens}>{children}</View>
    </View>
  );
}

function Item({ rotulo, children }: { rotulo?: string; children: ReactNode }) {
  const { cores } = useTema();
  return (
    <View style={styles.item}>
      <View style={[styles.marcador, { backgroundColor: cores.text.secondary }]} />
      <Texto estilo="Texto/Pequeno" style={styles.flex}>
        {rotulo ? <Forte>{`${rotulo}: `}</Forte> : null}
        {children}
      </Texto>
    </View>
  );
}

function Permissao({ icone, nome, porque }: { icone: NomeIcone; nome: string; porque: string }) {
  const { cores } = useTema();
  return (
    <View style={[styles.permissao, { borderColor: cores.border.subtle }]}>
      <Icone nome={icone} tamanho={20} cor={cores.text.primary} />
      <View style={styles.flex}>
        <Texto estilo="Texto/Botões e rótulos">{nome}</Texto>
        <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
          {porque}
        </Texto>
      </View>
    </View>
  );
}

function Paragrafo({ children }: { children: ReactNode }) {
  const { cores } = useTema();
  return (
    <Texto estilo="Texto/Médio" cor={cores.text.secondary}>
      {children}
    </Texto>
  );
}

function Forte({ children }: { children: ReactNode }) {
  const { cores } = useTema();
  // Herda o tamanho do texto em volta; só troca para a fonte de peso médio dos rótulos.
  return <Text style={[styles.forte, { color: cores.text.primary }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  resumo: { gap: space[8] },
  cartaoResumo: { flexDirection: 'row', alignItems: 'center', gap: space[12], padding: space[12], borderRadius: radius.md },
  forte: { fontFamily: tipografia['Texto/Botões e rótulos'].fontFamily },
  secao: { gap: space[12], paddingTop: space[16] },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  iconeSecao: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  caixa: { gap: space[12], padding: space[16], borderRadius: radius.md },
  itens: { gap: space[8] },
  item: { flexDirection: 'row', gap: space[8], alignItems: 'flex-start' },
  marcador: { width: 5, height: 5, borderRadius: radius.full, marginTop: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  chip: { flexDirection: 'row', alignItems: 'center', gap: space[4], paddingHorizontal: space[12], paddingVertical: space[8], borderRadius: radius.full },
  permissao: { flexDirection: 'row', gap: space[12], paddingVertical: space[12], borderBottomWidth: borderWidth.thin },
  selo: { flexDirection: 'row', alignItems: 'center', gap: space[12], padding: space[12], borderRadius: radius.md },
  nota: { gap: space[8], padding: space[16], borderRadius: radius.md, borderWidth: borderWidth.thin, borderStyle: 'dashed' },
  pedido: { gap: space[12], padding: space[16], borderRadius: radius.md, borderWidth: borderWidth.thin },
  perguntas: { gap: space[12] },
  pergunta: { flexDirection: 'row', gap: space[12], alignItems: 'flex-start' },
  numero: { width: 22, height: 22, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
});
