# Memorial de desenvolvimento do Consi

## Redesign 2.0.0

O redesenho parte de uma base neutra e de fundos granulados por fluxo e grupo de emoções. Laranja no Light e azul no Dark ficam como acentos. A tipografia TMT Limkin usa Light Serif nos títulos maiores, Book Flare nos títulos menores, Light Sans para leitura e Medium Sans para controles e legendas. A espiral passa a representar o Consi e os Premos continuam como personagens das emoções. [Changelog do Design System](https://www.figma.com/design/uNjbzEQbEh4RSjbYz4qNwG?node-id=2004-6899)

### Frentes de trabalho

| Frente | Escopo | Issues |
| --- | --- | --- |
| Fundamentos | Tipografia, cores, espaçamento e frases de destaque | [#41](https://github.com/mvcordeiro/consi-app/issues/41), [#42](https://github.com/mvcordeiro/consi-app/issues/42), [#46](https://github.com/mvcordeiro/consi-app/issues/46), [#47](https://github.com/mvcordeiro/consi-app/issues/47) |
| Fundos | Receitas por fluxo, grão, movimento e emoção do dia | [#43](https://github.com/mvcordeiro/consi-app/issues/43), [#44](https://github.com/mvcordeiro/consi-app/issues/44), [#45](https://github.com/mvcordeiro/consi-app/issues/45) |
| Componentes | Ações, entradas, navegação, cabeçalhos, cards, folhas, avisos e progresso | [#48](https://github.com/mvcordeiro/consi-app/issues/48), [#49](https://github.com/mvcordeiro/consi-app/issues/49), [#50](https://github.com/mvcordeiro/consi-app/issues/50) |
| Onboarding, Início e Pausa | Splash e permissões, estados da Home, rodas, timer e check-in | [#51](https://github.com/mvcordeiro/consi-app/issues/51), [#52](https://github.com/mvcordeiro/consi-app/issues/52), [#53](https://github.com/mvcordeiro/consi-app/issues/53) |
| Hobbies, Diário e Ajustes | Atividades, linha do tempo, registro e PIN, Sobre, sugestões e novidades | [#54](https://github.com/mvcordeiro/consi-app/issues/54), [#55](https://github.com/mvcordeiro/consi-app/issues/55), [#56](https://github.com/mvcordeiro/consi-app/issues/56) |
| Marca e superfícies externas | Logo, ícones, splash nativa, overlay, bolha e widgets | [#57](https://github.com/mvcordeiro/consi-app/issues/57), [#58](https://github.com/mvcordeiro/consi-app/issues/58) |
| Verificação e documentação | Auditoria, limpeza de referências antigas e registro do redesign | [#59](https://github.com/mvcordeiro/consi-app/issues/59), [#60](https://github.com/mvcordeiro/consi-app/issues/60), [#61](https://github.com/mvcordeiro/consi-app/issues/61) |

### Decisões de design

- As dez receitas têm referências editáveis em Light e Dark. Cada uma descreve paradas do gradiente, manchas desfocadas e grão estático. Sem emoção registrada no dia, o fluxo usa sua receita padrão. [Receitas no Figma](https://www.figma.com/design/uNjbzEQbEh4RSjbYz4qNwG?node-id=2004-7293)
- O véu entra entre o grão e o conteúdo. A revisão analítica estimou contraste mínimo de 4,70:1 em Dark e 4,78:1 em Light para os papéis de texto avaliados. [Auditoria de acessibilidade](./acessibilidade-auditoria.md)
- O modo Respiro aumenta intervalos médios e grandes. O modo Fixo preserva as medidas necessárias para ilustrações, controles e outras geometrias já definidas. [Espaço e forma no Figma](https://www.figma.com/design/uNjbzEQbEh4RSjbYz4qNwG?node-id=112-653)

### Antes e depois

As pranchas 2.0.0 ficam ao lado das referências anteriores nas páginas de cada fluxo. O vídeo de 24 segundos mostra um exemplo de cada fluxo. As comparações usam o topo da tela nos fluxos com rolagem. [Vídeo de antes e depois](./img/redesign-antes-depois.mp4) · [Design de Interação](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD)

| Tempo | Tela | Antes | Depois |
| --- | --- | --- | --- |
| 0:00 | Splash | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=919-1083) | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=3002-3986) |
| 0:04 | Início com check-ins | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=920-10999) | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=3004-7380) |
| 0:08 | Timer da Pausa | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=919-287) | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=3004-19256) |
| 0:12 | Hobbies | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=920-11546) | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=3003-7377) |
| 0:16 | Lista do Diário | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=916-326) | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=3004-26094) |
| 0:20 | Índice de Ajustes | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=908-315) | [Figma](https://www.figma.com/design/pVA2dqe3QJOJ2dORnLiZhD?node-id=3004-32195) |

### Implementação e lançamento

O aplicativo Android precisa adotar as novas fontes estáticas, os tokens, os componentes e os fundos em Skia, incluindo as condições de pausa do movimento. A limpeza dos arquivos de fonte vem após a migração dos seus usos. A publicação da biblioteca, a sincronização das instâncias que ainda apontam para a biblioteca original e a verificação no APK fazem parte do acompanhamento da versão. [Acompanhamento 2.0.0](https://github.com/mvcordeiro/consi-app/issues/62)
