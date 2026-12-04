import type { Idioma } from '@/i18n/mensagens';

// A ordem identifica a pergunta nas preferências do Diário. Acrescente novas perguntas no fim.
export const PERGUNTAS_DO_DIA: readonly Record<Idioma, string>[] = [
  {
    'pt-BR': 'O que você queria fazer quando pegou o celular pela primeira vez hoje?',
    en: 'What did you want to do when you picked up your phone for the first time today?',
    es: '¿Qué querías hacer cuando cogiste el móvil por primera vez hoy?',
  },
  {
    'pt-BR': 'Qual foi o momento mais calmo do seu dia até agora?',
    en: 'What has been the calmest moment of your day so far?',
    es: '¿Cuál ha sido el momento más tranquilo de tu día?',
  },
  {
    'pt-BR': 'Teve alguma hora em que você abriu um app sem perceber? O que estava sentindo?',
    en: 'Did you open an app without noticing today? How were you feeling?',
    es: '¿Abriste alguna app sin darte cuenta hoy? ¿Qué sentías?',
  },
  {
    'pt-BR': 'O que você fez hoje que não envolveu uma tela?',
    en: 'What did you do today that didn’t involve a screen?',
    es: '¿Qué hiciste hoy que no implicó una pantalla?',
  },
  {
    'pt-BR': 'Quem você gostaria de ter encontrado hoje, mesmo que por pouco tempo?',
    en: 'Who would you have liked to see today, even briefly?',
    es: '¿Con quién te habría gustado encontrarte hoy, aunque fuera un momento?',
  },
  {
    'pt-BR': 'O que te deixou inquieto hoje? E o que te acalmou?',
    en: 'What made you restless today? And what helped you calm down?',
    es: '¿Qué te dejó intranquilo hoy? ¿Y qué te ayudó a calmarte?',
  },
  {
    'pt-BR': 'Se hoje tivesse um título, qual seria?',
    en: 'If today had a title, what would it be?',
    es: 'Si hoy tuviera un título, ¿cuál sería?',
  },
  // celular e atenção
  {
    'pt-BR': 'Qual app mais chamou sua atenção hoje? O que você estava procurando nele?',
    en: 'What app got most of your attention today? What were you looking for in it?',
    es: '¿Qué app captó más tu atención hoy? ¿Qué buscabas en ella?',
  },
  {
    'pt-BR': 'Teve um momento hoje em que largar o celular foi bom? Como foi?',
    en: 'Was there a moment today when putting your phone down felt good? What was it like?',
    es: '¿En qué momento de hoy te sentó bien dejar el móvil? ¿Cómo fue?',
  },
  {
    'pt-BR': 'O que você estaria fazendo agora se o celular não existisse?',
    en: 'What would you be doing right now if phones didn’t exist?',
    es: '¿Qué estarías haciendo ahora si no existieran los móviles?',
  },
  {
    'pt-BR': 'Em que momento do dia você mais sentiu vontade de rolar a tela sem pensar?',
    en: 'When today did you most feel like scrolling without thinking?',
    es: '¿En qué momento del día tuviste más ganas de deslizar la pantalla sin pensar?',
  },
  {
    'pt-BR': 'O que você viu hoje numa tela que ficou na sua cabeça?',
    en: 'What did you see on a screen today that stuck with you?',
    es: '¿Qué viste hoy en una pantalla que se te quedó en la cabeza?',
  },
  {
    'pt-BR': 'Qual notificação você poderia ter ignorado hoje sem perder nada?',
    en: 'Which notification could you have ignored today without missing anything?',
    es: '¿Qué notificación podrías haber ignorado hoy sin perderte nada?',
  },
  {
    'pt-BR': 'Quando foi a última vez hoje que você ficou sem fazer nada, só olhando em volta?',
    en: 'When did you last do nothing today and simply look around?',
    es: '¿Cuándo fue la última vez hoy que te quedaste sin hacer nada, mirando a tu alrededor?',
  },
  {
    'pt-BR': 'O que te fez pegar o celular da última vez? Era o que você precisava?',
    en: 'What made you reach for your phone the last time? Was it what you needed?',
    es: '¿Qué te hizo coger el móvil la última vez? ¿Era lo que necesitabas?',
  },
  // corpo e presença
  {
    'pt-BR': 'Como está o seu corpo agora? Onde você sente mais tensão?',
    en: 'How does your body feel right now? Where do you feel the most tension?',
    es: '¿Cómo está tu cuerpo ahora? ¿Dónde notas más tensión?',
  },
  {
    'pt-BR': 'O que você ouviu hoje que não veio de um fone ou de uma tela?',
    en: 'What did you hear today that didn’t come from headphones or a screen?',
    es: '¿Qué oíste hoy que no salió de unos auriculares ni de una pantalla?',
  },
  {
    'pt-BR': 'Qual foi a última coisa que você comeu com calma, prestando atenção?',
    en: 'What was the last thing you ate slowly, paying attention to it?',
    es: '¿Qué fue lo último que comiste con calma, prestando atención?',
  },
  {
    'pt-BR': 'Você saiu de casa hoje? O que reparou no caminho?',
    en: 'Did you leave home today? What did you notice on the way?',
    es: '¿Saliste de casa hoy? ¿En qué te fijaste por el camino?',
  },
  {
    'pt-BR': 'Como você dormiu? O que gostaria de fazer diferente esta noite?',
    en: 'How did you sleep? What would you like to do differently tonight?',
    es: '¿Cómo dormiste? ¿Qué te gustaría hacer de otra manera esta noche?',
  },
  {
    'pt-BR': 'Que cheiro, som ou cor marcou o seu dia?',
    en: 'What smell, sound, or color stood out today?',
    es: '¿Qué olor, sonido o color marcó tu día?',
  },
  {
    'pt-BR': 'Quanto tempo você passou ao ar livre hoje? Como se sentiu?',
    en: 'How long did you spend outside today? How did it feel?',
    es: '¿Cuánto tiempo pasaste al aire libre hoy? ¿Cómo te sentiste?',
  },
  {
    'pt-BR': 'Respire fundo três vezes. O que mudou?',
    en: 'Take three deep breaths. What changed?',
    es: 'Respira hondo tres veces. ¿Qué cambió?',
  },
  // emoções
  {
    'pt-BR': 'Que emoção apareceu mais vezes hoje? Quando ela chegou?',
    en: 'Which emotion came up most often today? When did it show up?',
    es: '¿Qué emoción apareció más veces hoy? ¿Cuándo llegó?',
  },
  {
    'pt-BR': 'Teve algo hoje que te irritou mais do que deveria? Por quê?',
    en: 'Did something bother you more than you expected today? Why?',
    es: '¿Algo te irritó hoy más de lo que esperabas? ¿Por qué?',
  },
  {
    'pt-BR': 'O que você está evitando sentir hoje?',
    en: 'What are you trying not to feel today?',
    es: '¿Qué estás evitando sentir hoy?',
  },
  {
    'pt-BR': 'Qual foi o momento em que você se sentiu mais você mesmo hoje?',
    en: 'When did you feel most like yourself today?',
    es: '¿En qué momento de hoy sentiste que podías ser tú?',
  },
  {
    'pt-BR': 'Se o seu humor de hoje fosse um clima, qual seria?',
    en: 'If your mood today were the weather, what would it be?',
    es: 'Si tu estado de ánimo de hoy fuera el tiempo, ¿cómo estaría?',
  },
  {
    'pt-BR': 'O que te deu orgulho hoje, mesmo que seja pequeno?',
    en: 'What made you proud today, even if it was something small?',
    es: '¿Qué te dio orgullo hoy, aunque fuera algo pequeño?',
  },
  {
    'pt-BR': 'Do que você sentiu saudade hoje?',
    en: 'What did you miss today?',
    es: '¿Qué echaste de menos hoy?',
  },
  {
    'pt-BR': 'Teve algo hoje que te deu medo? O que ajudaria a enfrentar?',
    en: 'Did anything scare you today? What would help you face it?',
    es: '¿Algo te dio miedo hoy? ¿Qué te ayudaría a afrontarlo?',
  },
  {
    'pt-BR': 'O que você diria para alguém que estivesse sentindo o mesmo que você agora?',
    en: 'What would you say to someone who was feeling the way you do now?',
    es: '¿Qué le dirías a alguien que se sintiera como tú ahora?',
  },
  {
    'pt-BR': 'Qual pensamento se repetiu na sua cabeça hoje?',
    en: 'What thought kept coming back today?',
    es: '¿Qué pensamiento se repitió hoy en tu cabeza?',
  },
  // pessoas
  {
    'pt-BR': 'Com quem você conversou de verdade hoje, olhando nos olhos?',
    en: 'Who did you have a real conversation with today, looking them in the eye?',
    es: '¿Con quién hablaste de verdad hoy, mirándole a los ojos?',
  },
  {
    'pt-BR': 'Quem te fez rir hoje?',
    en: 'Who made you laugh today?',
    es: '¿Quién te hizo reír hoy?',
  },
  {
    'pt-BR': 'Tem alguém a quem você gostaria de mandar uma mensagem de carinho? O que diria?',
    en: 'Is there someone you’d like to send a kind message to? What would you say?',
    es: '¿A quién te gustaría enviarle un mensaje de cariño? ¿Qué le dirías?',
  },
  {
    'pt-BR': 'Qual conversa de hoje você gostaria de ter tido de outro jeito?',
    en: 'Which conversation today would you like to have had differently?',
    es: '¿Qué conversación de hoy te habría gustado tener de otra manera?',
  },
  {
    'pt-BR': 'Quem você admirou hoje, de perto ou de longe?',
    en: 'Who did you admire today, whether nearby or from afar?',
    es: '¿A quién admiraste hoy, de cerca o de lejos?',
  },
  {
    'pt-BR': 'Alguém precisou de você hoje? Como você se sentiu ajudando?',
    en: 'Did anyone need you today? How did it feel to help?',
    es: '¿Alguien te necesitó hoy? ¿Cómo te sentiste al ayudar?',
  },
  // gratidão e coisas boas
  {
    'pt-BR': 'Escreva três coisas pequenas que foram boas hoje.',
    en: 'Write down three small things that went well today.',
    es: 'Escribe tres pequeñas cosas que salieron bien hoy.',
  },
  {
    'pt-BR': 'O que você aprendeu hoje, mesmo sem querer?',
    en: 'What did you learn today, even by chance?',
    es: '¿Qué aprendiste hoy, aunque fuera sin querer?',
  },
  {
    'pt-BR': 'Qual foi a melhor parte do seu dia até agora?',
    en: 'What has been the best part of your day so far?',
    es: '¿Cuál ha sido la mejor parte de tu día hasta ahora?',
  },
  {
    'pt-BR': 'Pelo que você é grato hoje?',
    en: 'What are you grateful for today?',
    es: '¿Qué agradeces hoy?',
  },
  {
    'pt-BR': 'O que te deu energia hoje? E o que tirou?',
    en: 'What gave you energy today? What drained it?',
    es: '¿Qué te dio energía hoy? ¿Y qué te la quitó?',
  },
  {
    'pt-BR': 'Que gentileza você recebeu ou fez hoje?',
    en: 'What kindness did you receive or offer today?',
    es: '¿Qué gesto amable recibiste o tuviste hoy?',
  },
  // o dia e o que vem
  {
    'pt-BR': 'O que você quer deixar para amanhã sem culpa?',
    en: 'What can you leave for tomorrow without feeling guilty?',
    es: '¿Qué quieres dejar para mañana sin culpa?',
  },
  {
    'pt-BR': 'Se você pudesse repetir uma hora de hoje, qual seria?',
    en: 'If you could relive one hour of today, which would it be?',
    es: 'Si pudieras repetir una hora de hoy, ¿cuál sería?',
  },
  {
    'pt-BR': 'O que ficou por fazer hoje? Precisa mesmo ser feito?',
    en: 'What didn’t you get to today? Does it really need to get done?',
    es: '¿Qué quedó pendiente hoy? ¿De verdad hace falta hacerlo?',
  },
  {
    'pt-BR': 'O que você espera de amanhã?',
    en: 'What are you hoping for tomorrow?',
    es: '¿Qué esperas de mañana?',
  },
  {
    'pt-BR': 'Qual pequena mudança deixaria seus dias mais leves?',
    en: 'What small change would make your days feel lighter?',
    es: '¿Qué pequeño cambio haría más llevaderos tus días?',
  },
  {
    'pt-BR': 'Do que você precisa agora, neste momento?',
    en: 'What do you need right now, in this moment?',
    es: '¿Qué necesitas ahora mismo?',
  },
  {
    'pt-BR': 'O que você fez hoje só por você?',
    en: 'What did you do today just for yourself?',
    es: '¿Qué hiciste hoy solo para ti?',
  },
  {
    'pt-BR': 'Se você contasse o dia de hoje para uma criança, o que diria?',
    en: 'If you told a child about your day, what would you say?',
    es: 'Si le contaras a un niño cómo fue tu día, ¿qué le dirías?',
  },
  {
    'pt-BR': 'Que hobby ou atividade você gostaria de ter feito hoje? O que impediu?',
    en: 'What hobby or activity would you have liked to do today? What got in the way?',
    es: '¿Qué afición o actividad te habría gustado hacer hoy? ¿Qué te lo impidió?',
  },
  {
    'pt-BR': 'Termine a frase: hoje eu percebi que…',
    en: 'Finish the sentence: today I realized that…',
    es: 'Completa la frase: hoy me di cuenta de que…',
  },
];
