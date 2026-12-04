import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { sentimentos, type AtividadeMinha } from '@/data/catalogo';
import { emocaoPorId, useNomesEmocoes } from '@/data/emocoes';
import { useIdioma } from '@/i18n';
import { radius, space, useTema } from '@/theme';

import { Etiqueta } from '../Etiqueta';
import { Icone } from '../Icone';
import { Texto } from '../Texto';
import { ABA_A, AbaArraste, BordasArraste, sairPeloLado, useArrasteLateral, useLarguraTela, voltarAoLugar } from './Arraste';
import { BotaoCard } from './BotaoCard';
import { IconeHobby } from './IconeHobby';
import { textosAtividades } from './textosAtividades';

type Props = {
  atividade: AtividadeMinha;
  onAbrir: () => void;
  onMenu: () => void;
  /** Atalho ao lado do "•••": abre o mesmo "Adicionar à agenda" do menu. */
  onAgenda?: () => void;
  /** Botão "Apagar" (confirma antes). */
  onApagar: () => void;
  /** Arrastar para a esquerda: apaga na hora (com "Desfazer" no aviso). */
  onArrastarApagar?: () => void;
  /** Abre o detalhe já em "Suas atualizações". */
  onAtualizacoes: () => void;
  onFinalizar: () => void;
  onArrastando?: (a: boolean) => void;
  /** Margem lateral da página: as abas de feedback vão até a borda da tela. */
  margem: number;
};

/** Altura aproximada do card, para centralizar a aba de feedback. */
const ALTURA_CARD = 276;

/**
 * Card / Suas atividades (Figma 671:5710): ícone do hobby e menu "•••", título (Títulos/Pequeno),
 * prévia com "mais" e as ações Apagar, Suas atualizações e Finalizar.
 * Tem o mesmo gesto de "Para você": arrastar para a esquerda apaga, para a direita finaliza.
 * Concluída, troca as ações pela data e pelo sentimento e não arrasta.
 */
export function CardAtividade({
  atividade,
  onAbrir,
  onMenu,
  onAgenda,
  onApagar,
  onArrastarApagar,
  onAtualizacoes,
  onFinalizar,
  onArrastando,
  margem,
}: Props) {
  const { cores } = useTema();
  const { idioma, t } = useIdioma();
  const textos = textosAtividades[idioma];
  useNomesEmocoes();
  const largura = useLarguraTela();
  const concluida = atividade.status === 'concluida';
  const arraste = useArrasteLateral({
    onArrastando,
    onSoltar: (lado, pan) => {
      if (lado === 'esquerda' && onArrastarApagar) sairPeloLado(pan, 'esquerda', largura, onArrastarApagar);
      else {
        voltarAoLugar(pan);
        if (lado === 'direita') onFinalizar();
      }
    },
  });
  const giro = arraste.pan.interpolate({ inputRange: [-96, 0, 96], outputRange: ['-2deg', '0deg', '2deg'] });

  const card = (
    <View style={[styles.card, { backgroundColor: cores.vidro.base }]}>
      <View style={styles.corpo}>
        <View style={styles.topo}>
          <IconeHobby hobby={atividade.hobby} icone={atividade.icone} caixa={24} />
          <View style={styles.topoDireita}>
            {!concluida && onAgenda ? (
              <Pressable
                onPress={onAgenda}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={
                  atividade.lembrete
                    ? `${textos.naAgenda}, ${atividade.lembrete.rotulo}. ${textos.mudarLembrete} ${atividade.titulo}`
                    : `${textos.agenda}: ${atividade.titulo}`
                }
                style={atividade.lembrete ? null : styles.menu}
              >
                {atividade.lembrete ? (
                  <Etiqueta rotulo={atividade.lembrete.rotulo} tom="info" iconeNode={<Icone nome="calendario" tamanho={16} />} />
                ) : (
                  <Icone nome="calendario" />
                )}
              </Pressable>
            ) : atividade.lembrete && !concluida ? (
              <Etiqueta rotulo={atividade.lembrete.rotulo} tom="info" iconeNode={<Icone nome="calendario" tamanho={16} />} />
            ) : null}
            <Pressable
              onPress={onMenu}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={`${textos.opcoes} ${atividade.titulo}`}
              style={styles.menu}
            >
              <Icone nome="menu-horizontal" />
            </Pressable>
          </View>
        </View>
        <Pressable onPress={onAbrir} accessibilityRole="button" style={styles.textos}>
          <Texto estilo="Títulos/Pequeno" numberOfLines={2}>
            {atividade.titulo}
          </Texto>
          <Texto estilo="Texto/Médio" numberOfLines={2}>
            {`${atividade.resumo}... `}
            <Texto estilo="Texto/Médio" cor={cores.text.tertiary}>
              {t('hobbies.mais')}
            </Texto>
          </Texto>
        </Pressable>
      </View>

      {concluida ? (
        <View style={styles.etiquetas}>
          <Etiqueta
            rotulo={atividade.concluidaEm ? `${textos.concluidaEm} ${new Date(atividade.concluidaEm).toLocaleDateString(idioma)}` : textos.concluida}
            tom="sucesso"
            iconeNode={<Icone nome="rosto-positivo" tamanho={16} cor={cores.text.primary} />}
          />
          {atividade.emocao ? (
            <Etiqueta rotulo={emocaoPorId(atividade.emocao)?.nome ?? ''} tom="info" />
          ) : atividade.sentimento ? (
            <Etiqueta rotulo={sentimentos[atividade.sentimento].rotulo} tom="info" />
          ) : null}
        </View>
      ) : (
        <View style={styles.acoes}>
          <BotaoCard
            fundo={cores.bg['error-subtle']}
            icone={<Icone nome="lixeira" />}
            rotulo={textos.apagar}
            acessibilidade={`${textos.apagar} ${atividade.titulo}`}
            onPress={onApagar}
          />
          {/* Meio: as atualizações da pessoa nesta atividade (a conversa fica no detalhe). */}
          <BotaoCard
            esticar={false}
            style={styles.conversa}
            fundo={cores.vidro.base}
            icone={<Icone nome="texto-quadrado" />}
            acessibilidade={`${textos.atualizacoes} ${atividade.titulo}`}
            onPress={onAtualizacoes}
          />
          <BotaoCard
            fundo={cores.bg['success-subtle']}
            icone={<Icone nome="rosto-positivo" />}
            rotulo={textos.finalizar}
            acessibilidade={`${textos.finalizar} ${atividade.titulo}`}
            onPress={onFinalizar}
          />
        </View>
      )}
    </View>
  );

  if (concluida) return card;

  return (
    <View style={{ marginHorizontal: -margem }}>
      <Animated.View
        {...arraste.handlers}
        style={{ marginHorizontal: margem, transform: [{ translateX: arraste.pan }, { rotate: giro }] }}
      >
        {card}
        <BordasArraste progressoEsq={arraste.progressoEsq} progressoDir={arraste.progressoDir} />
      </Animated.View>
      <AbaArraste
        lado="esquerda"
        progresso={arraste.progressoEsq}
        cor={cores.feedback.error}
        icone="lixeira"
        corIcone={cores.bg['error-subtle']}
        topo={(ALTURA_CARD - ABA_A) / 2}
      />
      <AbaArraste
        lado="direita"
        progresso={arraste.progressoDir}
        cor={cores.feedback.success}
        icone="rosto-positivo"
        corIcone={cores.bg['success-subtle']}
        topo={(ALTURA_CARD - ABA_A) / 2}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: space[20],
    paddingHorizontal: space[20],
    paddingVertical: space[24],
    borderRadius: radius.card,
  },
  corpo: { gap: space[32] },
  topo: { height: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topoDireita: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  menu: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  textos: { gap: space[12] },
  acoes: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  conversa: { width: 64 },
  etiquetas: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
});
