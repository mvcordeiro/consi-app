import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Atividade } from '@/data/catalogo';
import { useAutorExibido } from '@/data/perfil';
import { useIdioma } from '@/i18n';
import { lineHeight, radius, space, useTema } from '@/theme';

import { Avatar } from '../Avatar';
import { Icone } from '../Icone';
import { Texto } from '../Texto';
import { BotaoCard } from './BotaoCard';
import { IconeHobby } from './IconeHobby';

/** Altura do "Card 01 / Current" de Para você (Figma 671:5300): 24 + 212 + 32 + 48 + 24. */
export const ALTURA_CARD_SUGESTAO = 340;

/** Resumo seguido do texto da atividade: a prévia enche as linhas que cabem no card. */
function previa(a: Atividade) {
  const corpo = a.conteudo
    .filter((b) => b.texto && b.tipo !== 'imagem')
    .map((b) => b.texto)
    .join(' ');
  return corpo ? `${a.resumo} ${corpo}` : a.resumo;
}

/** Altura que sobra para título + resumo: card − padding − topo − espaços − ações. */
const ALTURA_TEXTOS = ALTURA_CARD_SUGESTAO - space[24] * 2 - 24 - space[24] - space[16] - 48 - space[16];

type Props = {
  sugestao: Atividade;
  totalComentarios: number;
  onIgnorar: () => void;
  onConversa: () => void;
  onAceitar: () => void;
  onMais: () => void;
};

/**
 * Card / Para você (Figma 671:5300, e o botão do meio das telas de interação 574:3136):
 * autor + tempo, ícone do hobby, título (Títulos/Médio), prévia com "mais" e as três ações —
 * ignorar (bg/error-subtle), conversa com a contagem (bg/base) e aceitar (bg/success-subtle).
 */
export function CardSugestao({ sugestao, totalComentarios, onIgnorar, onConversa, onAceitar, onMais }: Props) {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  const exibir = useAutorExibido();
  // O resumo usa todas as linhas que cabem depois do título (que pode ter 1 a 3 linhas).
  const [linhasTitulo, setLinhasTitulo] = useState(2);
  const linhasResumo = Math.max(2, Math.floor((ALTURA_TEXTOS - linhasTitulo * lineHeight['title-md']) / lineHeight['body-md']) - 1);
  const autor = sugestao.permissoes.mostrarAutor
    ? exibir(sugestao.autor)
    : { usuario: t('hobbies.pessoaComunidade'), iniciais: '·' };
  const comentarios = totalComentarios.toLocaleString(idioma);
  return (
    <View style={styles.conteudo}>
      {/* O card todo abre a atividade: com um resumo longo, o "mais" fica no fim das linhas que cabem. */}
      <Pressable onPress={onMais} accessibilityRole="button" accessibilityLabel={t('hobbies.abrirAtividade', { titulo: sugestao.titulo })} style={styles.corpo}>
        <View style={styles.topo}>
          <View style={styles.autor}>
            <Avatar tamanho={24} foto={autor.foto} iniciais={autor.iniciais} consi={autor.usuario === 'Consi'} />
            <Texto estilo="Texto/Pequeno" numberOfLines={1} style={styles.encolher}>
              {autor.usuario}
            </Texto>
            {sugestao.quando ? <Texto estilo="Texto/Pequeno">{`· ${sugestao.quando}`}</Texto> : null}
          </View>
          <View style={styles.icone}>
            <IconeHobby hobby={sugestao.hobby} icone={sugestao.icone} caixa={24} />
          </View>
        </View>
        <View style={styles.textos}>
          <Texto
            estilo="Títulos/Médio"
            numberOfLines={3}
            onTextLayout={(e) => setLinhasTitulo(Math.min(3, Math.max(1, e.nativeEvent.lines.length)))}
          >
            {sugestao.titulo}
          </Texto>
          <View>
            <Texto estilo="Texto/Médio" numberOfLines={linhasResumo}>
              {previa(sugestao)}
            </Texto>
            <Texto estilo="Texto/Médio" cor={cores.text.tertiary}>
              {t('hobbies.mais')}
            </Texto>
          </View>
        </View>
      </Pressable>
      <View style={styles.acoes}>
        <BotaoCard
          fundo={cores.bg['error-subtle']}
          icone={<Icone nome="rosto-mal-humorado" />}
          acessibilidade={t('hobbies.ignorarSugestao')}
          onPress={onIgnorar}
        />
        {sugestao.permissoes.comentarios ? (
          <BotaoCard
            fundo={cores.vidro.base}
            icone={<Icone nome="conversa" />}
            rotulo={comentarios}
            acessibilidade={t(totalComentarios === 1 ? 'hobbies.conversaUm' : 'hobbies.conversaVarios', { n: comentarios })}
            onPress={onConversa}
          />
        ) : null}
        <BotaoCard
          fundo={cores.bg['success-subtle']}
          icone={<Icone nome="rosto-positivo" />}
          acessibilidade={t('hobbies.aceitarSugestao')}
          onPress={onAceitar}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conteudo: {
    height: ALTURA_CARD_SUGESTAO,
    justifyContent: 'space-between',
    // 2.0.0: mais respiro dentro do card
    padding: space[24],
    borderRadius: radius.card,
  },
  corpo: { gap: space[24] },
  topo: { height: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[8] },
  autor: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[8], minWidth: 0 },
  encolher: { flexShrink: 1 },
  icone: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  textos: { gap: space[16] },
  acoes: { flexDirection: 'row', gap: space[12] },
});
