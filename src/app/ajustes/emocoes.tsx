import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { TelaAjustes } from '@/components/ajustes';
import { useAviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { CampoTexto } from '@/components/CampoTexto';
import { Folha } from '@/components/Folha';
import { BalaoEmocao } from '@/components/home/BalaoEmocao';
import { Texto } from '@/components/Texto';
import { emocaoPorId, principais, useNomesEmocoes, type Emocao } from '@/data/emocoes';
import { vibrarSucesso } from '@/data/haptica';
import {
  LIMITE_NOME_EMOCAO,
  limparNome,
  NOMES_PADRAO,
  nomeNoEstilo,
  type NomesEmocoes,
} from '@/data/nomesEmocoes';
import { definirPreferencias, preferenciasAtuais } from '@/data/preferencias';
import { useIdioma } from '@/i18n';
import { space, useTema } from '@/theme';

const gravar = (nomesEmocoes: NomesEmocoes) => definirPreferencias({ nomesEmocoes });

/** Uma emoção principal e a variação dela (a que aparece ao segurar no check-in). */
type Par = { principal: Emocao; variacao?: Emocao };
const pares = (): Par[] => principais.map((p) => ({ principal: p, variacao: emocaoPorId(p.variacao) }));

const trocado = (e: Emocao) => e.nome !== e.nomeOriginal;

/**
 * Ajustes → Personalizar → Nomes das emoções (Figma: "Nomes das emoções · grade").
 * As 7 emoções principais na ordem do arco, cada uma com a sua variação pequena ao lado.
 * Tocar num par abre a folha para escrever o nome das duas. O nome novo aparece em todo o app e
 * nos widgets. No fim da página, um link volta todos aos nomes padrão.
 */
export default function PaginaNomesEmocoes() {
  const { t } = useIdioma();
  const falar = (e: Emocao) => trocado(e) ? t('ajustes.emocaoEra', { nome: e.nome, original: e.nomeOriginal }) : e.nome;
  const { cores } = useTema();
  const nomes = useNomesEmocoes();
  const [aviso, mostrarAviso] = useAviso({ comBarra: false });
  // O par da folha continua montado enquanto a folha desce.
  const [folha, setFolha] = useState<{ par: Par; visivel: boolean } | null>(null);
  const mudou = nomes.estilo !== 'padrao' || Object.keys(nomes.proprios).length > 0;

  const restaurar = () => {
    const antes = nomes;
    gravar(NOMES_PADRAO);
    mostrarAviso(t('ajustes.nomesRestaurados'), { rotulo: t('ajustes.desfazer'), onPress: () => gravar(antes) });
  };

  return (
    <TelaAjustes titulo={t('ajustes.nomesEmocoes')} voltar={t('ajustes.personalizar')} aviso={aviso}>
      <View style={styles.conteudo}>
        <Texto estilo="Texto/Pequeno" cor={cores.text.secondary}>
          {t('ajustes.nomesDesc')}
        </Texto>

        <View style={styles.grade}>
          {pares().map((par) => {
            const { principal: p, variacao: v } = par;
            return (
              <Pressable
                key={p.id}
                onPress={() => setFolha({ par, visivel: true })}
                accessibilityRole="button"
                accessibilityLabel={v ? t('ajustes.emocaoVariacao', { nome: falar(p), variacao: falar(v) }) : falar(p)}
                accessibilityHint={t('ajustes.trocarNomes')}
                style={({ pressed }) => [styles.celula, pressed && { opacity: 0.7 }]}
              >
                <View style={styles.rostos}>
                  <BalaoEmocao Svg={p.Svg} Textura={p.Textura} circulo={p.circulo} tamanho={64} flutuar={false} />
                  {v ? (
                    <View style={styles.rostoVariacao}>
                      <BalaoEmocao Svg={v.Svg} Textura={v.Textura} circulo={v.circulo} tamanho={34} flutuar={false} />
                    </View>
                  ) : null}
                </View>
                <Texto
                  estilo="Texto/Botões e rótulos"
                  cor={trocado(p) ? cores.text.primary : cores.text.secondary}
                  style={styles.centro}
                  numberOfLines={2}
                >
                  {p.nome}
                </Texto>
                {v ? (
                  <Texto
                    estilo="Legenda/Pequena"
                    cor={trocado(v) ? cores.text.secondary : cores.text.tertiary}
                    style={styles.centro}
                    numberOfLines={2}
                  >
                    {v.nome}
                  </Texto>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {mudou ? (
          <Pressable onPress={restaurar} accessibilityRole="button" hitSlop={8} style={styles.restaurar}>
            <Texto estilo="Texto/Botões e rótulos" cor={cores.text.link} style={styles.centro}>
              {t('ajustes.restaurarNomes')}
            </Texto>
          </Pressable>
        ) : null}
      </View>

      {folha ? (
        <FolhaNomes
          key={folha.par.principal.id}
          par={folha.par}
          visivel={folha.visivel}
          nomes={nomes}
          onFechar={() => setFolha({ ...folha, visivel: false })}
          onSalvo={() => {
            setFolha({ ...folha, visivel: false });
            mostrarAviso(t('ajustes.nomesSalvos'));
          }}
        />
      ) : null}
    </TelaAjustes>
  );
}

/** Um campo de nome na folha, com a contagem de letras. */
function CampoNome({
  rotulo,
  valor,
  onChange,
  onEnviar,
  foco,
}: {
  rotulo: string;
  valor: string;
  onChange: (v: string) => void;
  onEnviar: () => void;
  foco?: boolean;
}) {
  const { t } = useIdioma();
  const { cores } = useTema();
  return (
    <View style={styles.campo}>
      <CampoTexto
        rotulo={rotulo}
        value={valor}
        onChangeText={onChange}
        maxLength={LIMITE_NOME_EMOCAO}
        autoCapitalize="sentences"
        autoFocus={foco}
        selectTextOnFocus
        returnKeyType="done"
        onSubmitEditing={onEnviar}
      />
      <Texto estilo="Legenda/Pequena" cor={cores.text.tertiary}>
        {t('ajustes.contagemLetras', { atual: valor.length, limite: LIMITE_NOME_EMOCAO })}
      </Texto>
    </View>
  );
}

/** Folha de um par: o nome da emoção principal e o da variação, e voltar aos nomes do estilo. */
function FolhaNomes({
  par: { principal: p, variacao: v },
  visivel,
  nomes,
  onFechar,
  onSalvo,
}: {
  par: Par;
  visivel: boolean;
  nomes: NomesEmocoes;
  onFechar: () => void;
  onSalvo: () => void;
}) {
  const { t } = useIdioma();
  const [valorP, setValorP] = useState(p.nome);
  const [valorV, setValorV] = useState(v?.nome ?? '');
  const lista = v ? ([[p, valorP], [v, valorV]] as const) : ([[p, valorP]] as const);
  const prontos = lista.every(([, valor]) => !!limparNome(valor));
  const temProprio = lista.some(([e]) => !!nomes.proprios[e.id]);

  const salvar = () => {
    if (!prontos) return;
    const proprios = { ...nomes.proprios };
    for (const [e, valor] of lista) {
      const limpo = limparNome(valor);
      if (limpo === nomeNoEstilo(nomes.estilo, e.id, preferenciasAtuais().genero)) delete proprios[e.id];
      else proprios[e.id] = limpo;
    }
    gravar({ ...nomes, proprios });
    vibrarSucesso();
    onSalvo();
  };

  const voltar = () => {
    const proprios = { ...nomes.proprios };
    for (const [e] of lista) delete proprios[e.id];
    gravar({ ...nomes, proprios });
    onSalvo();
  };

  return (
    <Folha visivel={visivel} onFechar={onFechar}>
      <View style={styles.topoFolha}>
        <View style={styles.rostos}>
          <BalaoEmocao Svg={p.Svg} Textura={p.Textura} circulo={p.circulo} tamanho={56} flutuar={false} />
          {v ? (
            <View style={styles.rostoVariacao}>
              <BalaoEmocao Svg={v.Svg} Textura={v.Textura} circulo={v.circulo} tamanho={30} flutuar={false} />
            </View>
          ) : null}
        </View>
        <Texto estilo="Títulos/Médio" style={styles.flex} numberOfLines={2}>
          {v ? t('ajustes.emocoesPar', { nome: p.nome, variacao: v.nome }) : p.nome}
        </Texto>
      </View>

      <CampoNome rotulo={t('ajustes.nomeEmocao')} valor={valorP} onChange={setValorP} onEnviar={salvar} foco />
      {v ? <CampoNome rotulo={t('ajustes.nomeVariacao')} valor={valorV} onChange={setValorV} onEnviar={salvar} /> : null}

      <View style={styles.botoes}>
        <Botao rotulo={t('ajustes.salvar')} estado={prontos ? 'normal' : 'desabilitado'} disabled={!prontos} onPress={salvar} />
        {temProprio ? <Botao estilo="secundario" rotulo={t('ajustes.nomesEstilo')} onPress={voltar} /> : null}
      </View>
    </Folha>
  );
}

const styles = StyleSheet.create({
  conteudo: { gap: space[24] },
  restaurar: { paddingVertical: space[8] },
  grade: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[24] },
  celula: { width: '33.33%', paddingHorizontal: space[4], alignItems: 'center', gap: space[2] },
  // a variação fica pequena, encaixada embaixo à direita da principal
  rostos: { paddingRight: space[12], paddingBottom: space[4], marginBottom: space[4] },
  rostoVariacao: { position: 'absolute', right: 0, bottom: 0 },
  centro: { textAlign: 'center' },
  topoFolha: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  flex: { flex: 1 },
  campo: { gap: space[8] },
  botoes: { gap: space[12] },
});
