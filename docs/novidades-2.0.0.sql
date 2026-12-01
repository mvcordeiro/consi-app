-- Novidades da versão 2.0.0 (APK versionCode 17; inclui a 1.4.0, que não teve APK próprio),
-- para a tela Ajustes → Comunidade → Novidades.
-- Rodar no SQL Editor do Supabase (projeto Consi). A escrita em `versoes` é só de admin.
insert into public.versoes (versao, titulo, data, itens, publicada)
values (
  '2.0.0',
  'Um Consi novo, mais calmo',
  current_date,
  '[
    {"tipo": "novo", "texto": "Visual novo: fundos com textura que se movem devagar e mudam de cor com a emoção do seu dia."},
    {"tipo": "novo", "texto": "A espiral é a nova marca do Consi, no app, no ícone, na abertura e nas notificações."},
    {"tipo": "novo", "texto": "Escolha a duração da pausa girando uma roda, e o Cuidar tempo ganhou intervalos curtos e duração do seu jeito."},
    {"tipo": "novo", "texto": "Atividades salvas ganharam atalho para a agenda."},
    {"tipo": "melhoria", "texto": "Letras mais leves, mais espaço nas telas e mais contraste sobre os fundos, nos modos claro e escuro."},
    {"tipo": "melhoria", "texto": "O timer flutuante segue o tema do celular, troca de formato com um toque e avisa nos últimos 15 segundos."},
    {"tipo": "melhoria", "texto": "Widgets com o visual novo, e em Ajustes você escolhe entre o ícone do Consi e o da sua emoção."},
    {"tipo": "melhoria", "texto": "Emoções com uma escala principal mais simples."},
    {"tipo": "correcao", "texto": "A pausa não deixa mais passar ao voltar pelos Aplicativos recentes e fecha o app quando termina."},
    {"tipo": "correcao", "texto": "O botão Voltar do celular leva de volta à pausa, e o timer flutuante volta depois do intervalo."},
    {"tipo": "correcao", "texto": "O Diário fica desbloqueado enquanto o app está aberto, e o teclado não cobre mais os campos."},
    {"tipo": "correcao", "texto": "Frases do destaque do Início não são mais cortadas."}
  ]'::jsonb,
  true
);
