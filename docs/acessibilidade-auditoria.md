# Auditoria de acessibilidade do Consi 2.0.0

O painel registra a revisão visual e a issue acompanha a validação do aplicativo. [Painel no Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=3002-3943) · [Issue #59](https://github.com/mvcordeiro/consi-app/issues/59)

## Contraste dos fundos granulados

A análise cobre as dez receitas em Light e Dark. Para cada receita, combina as intensidades extremas por canal RGB das paradas e manchas, aplica o extremo do grão em Overlay na opacidade especificada e compõe o véu sobre o resultado. Esse cálculo é um limite conservador que cobre a combinação de cores em qualquer posição. Os valores abaixo usam a fórmula de luminância relativa do WCAG e a especificação de cor sRGB do Figma.

| Modo | Pior caso | Contraste sem véu | Contraste com véu | Véu |
| --- | --- | ---: | ---: | --- |
| Light | Texto terciário sobre Splash | 4,21:1 | 4,78:1 | Branco `#FFFFFF29` |
| Dark | Link sobre emoção quente | 2,04:1 | 4,70:1 | Preto `#0000006B` |
| Light | Borda padrão sobre Splash | 2,86:1 | 3,25:1 | Branco `#FFFFFF29` |
| Dark | Borda padrão sobre emoção quente | 1,65:1 | 3,81:1 | Preto `#0000006B` |

Com o véu, os tokens analisados atingem 4,5:1 para texto e 3:1 para bordas funcionais e foco. No Dark, até o texto primário pode ficar em 3,59:1 sem proteção. O `bg/gradient-scrim` fica entre o grão e o conteúdo. Cards e controles com fundo opaco precisam de avaliação própria em cada estado.

## Legibilidade e movimento

- Light Sans começa em 16 px e Light Serif, em 30 px. Rótulos e legendas usam Medium Sans. Conferir a escala do sistema no Android, inclusive quebra de linha, altura e truncamento.
- O texto justificado é reservado a frases de destaque. Use a variante alinhada à esquerda quando a largura ou a frase produzirem espaços grandes entre palavras. Conferir a splash, as citações e as frases curtas de reflexão.
- A animação mantém o grão estático e desloca as manchas em ciclos de 20 a 40 segundos. O fundo deve permanecer estático com a preferência de movimento reduzido, em segundo plano e com economia de bateria.

## Validação do APK

- Conferir cores sobre pixels renderizados, inclusive no pior quadro da transição entre receitas, em Light e Dark.
- Exercitar os gestos com TalkBack, conferir a ordem de foco e verificar alvos de toque de pelo menos 44 dp conforme o Design System.
- Exercitar movimento reduzido, retorno do segundo plano e economia de bateria em aparelho Android de entrada. Registrar o modelo, a versão do sistema e o resultado de cada cenário.
