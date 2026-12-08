-- Novidades da versão 2.0.2 (EAS Update sobre o APK 2.0.1, versionCode 18; sem APK novo),
-- para a tela Ajustes → Comunidade → Novidades.
-- Rodar no SQL Editor do Supabase (projeto Consi). A escrita em `versoes` é só de admin.
insert into public.versoes (versao, titulo, data, itens, publicada)
values (
  '2.0.2',
  'Ajustes que vieram dos testes',
  current_date,
  '[
    {"tipo": "novo", "texto": "Ajustes ganhou a página Configurar grupos de aplicativos, com os mesmos grupos da tela inicial."},
    {"tipo": "novo", "texto": "Tempo fixo por app: toque num app dentro do grupo e escolha por quanto tempo ele abre depois da pausa, sem precisar responder toda vez."},
    {"tipo": "novo", "texto": "No começo, os apps que você separa vão direto para os grupos Cuidar tempo, Apenas pausar e Não interromper. O grupo Livre saiu."},
    {"tipo": "novo", "texto": "Escolha quantos hobbies quiser no começo, não só três."},
    {"tipo": "melhoria", "texto": "A pausa mostra Não quero usar este app agora e explica antes por quanto tempo o app fica fechado se você escolher não abrir."},
    {"tipo": "melhoria", "texto": "As permissões do Android agora vêm só em texto, com passo a passo e o motivo de cada uma."},
    {"tipo": "melhoria", "texto": "Seus aplicativos aparece antes dos drops no Início, e as outras seções chegam aos poucos nas primeiras vezes que você abre o app."},
    {"tipo": "melhoria", "texto": "As seções de hobbies e o Diário estão identificadas com mais clareza, e o card de sugestões mostra que dá para arrastar."},
    {"tipo": "melhoria", "texto": "Nas telas do começo, os títulos ficam sempre na mesma altura, e um app de exemplo mostra como arrastar até a caixa."},
    {"tipo": "correcao", "texto": "A pergunta sobre como prefere que a gente se refira a você não vem mais com uma opção marcada."},
    {"tipo": "correcao", "texto": "Os marcadores do Diário saíram: mais confundiam do que ajudavam. Os que você já tinha continuam nos momentos."}
  ]'::jsonb,
  true
);
