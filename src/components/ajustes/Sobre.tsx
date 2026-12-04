import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { router, type Href } from 'expo-router';
import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { nuvemConfigurada } from '@/data/nuvem/cliente';
import { space, useTema } from '@/theme';
import { useIdioma } from '@/i18n';
import { textoAjustes } from './textosLocais';

import { Botao } from '../Botao';
import { Texto } from '../Texto';
import { AtualizacaoApp } from './AtualizacaoApp';
import { Ajuste, Divisoria } from './Cartao';

const TOQUES_ADMIN = 7;

type InfoSobre = { repositorio?: string; licenca?: string };

/** A versão que a pessoa reconhece (app.json → expo.version), igual no APK, no web e no Expo Go. */
export function versaoDoApp() {
  return Constants.expoConfig?.version ?? '';
}

/**
 * Ajustes → Sobre. Linguagem simples, sem detalhes de build: a versão, por que dá para confiar
 * no app mesmo fora da Play Store (dados no aparelho, criptografia, código aberto) e com o que ele
 * é feito. O endereço do código e a licença vêm de app.json → expo.extra.sobre (dá para trocar
 * por EAS Update). Tocar 7 vezes seguidas na versão chama `onAdmin` (entrada da moderação).
 */
export function Sobre({ onAdmin }: { onAdmin?: () => void }) {
  const { cores } = useTema();
  const { idioma } = useIdioma();
  const tr = (texto: Parameters<typeof textoAjustes>[1]) => textoAjustes(idioma, texto);
  const toques = useRef({ n: 0, ultimo: 0 });
  const info = ((Constants.expoConfig?.extra as { sobre?: InfoSobre } | undefined)?.sobre ?? {}) as InfoSobre;
  const licenca = info.licenca ?? 'MIT';

  const tocar = () => {
    if (!onAdmin) return;
    const agora = Date.now();
    const t = toques.current;
    t.n = agora - t.ultimo < 600 ? t.n + 1 : 1;
    t.ultimo = agora;
    if (t.n >= TOQUES_ADMIN) {
      t.n = 0;
      onAdmin();
    }
  };

  return (
    <View>
      <Pressable onPress={tocar} accessibilityRole="text" accessibilityLabel={`Consi, ${idioma === 'en' ? 'version' : idioma === 'es' ? 'versión' : 'versão'} ${versaoDoApp()}`} style={styles.versao}>
        <Texto estilo="Títulos/Médio">Consi</Texto>
        <Texto cor={cores.text.secondary}>{idioma === 'en' ? 'Version' : idioma === 'es' ? 'Versión' : 'Versão'} {versaoDoApp()}</Texto>
      </Pressable>

      <AtualizacaoApp />

      <Divisoria />
      <Ajuste
        titulo={tr('Seus registros ficam com você')}
        icone="caderno"
        descricao={tr('Diário, emoções, hobbies e grupos ficam só neste celular. Não existe conta nem login, e nada disso vai para servidores.')}
      />

      <Divisoria />
      <Ajuste
        titulo={tr('Protegido no aparelho')}
        icone="cadeado"
        descricao={tr('Os dados ficam num banco criptografado. A chave que abre esse banco fica no cofre de segurança do Android, que outros apps não conseguem ler.')}
      />

      <Divisoria />
      <Ajuste
        titulo={tr('O que sai do celular')}
        icone="rede-mundial"
        descricao={tr('O que você escreve em Sugestões e os seus votos, sem seu nome nem e-mail. No piloto, também quais telas e recursos você usa (nunca o que você escreve), ligado a um código aleatório. Dá para desligar em Privacidade e dados.')}
      />

      <Divisoria />
      <Ajuste
        titulo={tr('Por que não está na Play Store?')}
        icone="bagagem"
        descricao={tr('O Consi está em teste com poucas pessoas. O instalador é gerado a partir deste mesmo código pelo EAS, o serviço de compilação da Expo, e as atualizações chegam pelo próprio app.')}
      />

      <Divisoria />
      <Ajuste titulo={tr('Feito com')} icone="programacao" descricao={tr('Expo e React Native no app, SQLite criptografado para os seus dados e Supabase só para Sugestões, Novidades e Feedback.')} />

      {nuvemConfigurada() ? (
        <>
          <Divisoria />
          <Ajuste titulo={tr('Achou um problema?')} icone="aviao-papel" descricao={tr('Conte direto para a equipe. Só a gente lê.')}>
            <Botao rotulo={tr('Mandar feedback')} estilo="secundario" onPress={() => router.push('/ajustes/feedback' as Href)} />
          </Ajuste>
        </>
      ) : null}

      {/* Por último (pedido do produto). O piloto saiu daqui: fica no rodapé da aba Ajustes. */}
      <Divisoria />
      <Ajuste
        titulo={tr('Código aberto')}
        icone="selo"
        descricao={idioma === 'en' ? `Consi is open source under the ${licenca} license. Anyone can read the code and see what the app does with your data.` : idioma === 'es' ? `Consi es de código abierto bajo la licencia ${licenca}. Cualquiera puede leer el código y comprobar qué hace la app con tus datos.` : `O Consi é código aberto, sob a licença ${licenca}. Qualquer pessoa pode ler o código e conferir o que o app faz com os seus dados.`}
      >
        {info.repositorio ? (
          <Botao rotulo={tr('Ver o código no GitHub')} estilo="secundario" onPress={() => Linking.openURL(info.repositorio!)} />
        ) : null}
      </Ajuste>
    </View>
  );
}

const styles = StyleSheet.create({
  versao: { gap: space[4], paddingBottom: space[16] },
});
