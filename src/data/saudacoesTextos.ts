import type { Idioma } from '@/i18n';

/** O texto em português identifica a saudação no histórico gravado pelas versões anteriores. */
export const saudacoes = {
  retorno: [
    {
      'pt-BR': 'Que bom te ver de novo{, nome}!\nComo você tem estado?',
      en: 'It\'s good to see you again{, nome}!\nHow have you been?',
      es: '¡Qué gusto verte de nuevo{, nome}!\n¿Cómo has estado?',
    },
    {
      'pt-BR': 'Oi de novo{, nome}!\nComo foram esses dias?',
      en: 'Hello again{, nome}!\nHow have the last few days been?',
      es: '¡Hola de nuevo{, nome}!\n¿Cómo han sido estos días?',
    },
    {
      'pt-BR': 'Que bom que você voltou{, nome}.\nO que mudou por aí?',
      en: 'I\'m glad you\'re back{, nome}.\nWhat\'s changed lately?',
      es: 'Qué bueno que volviste{, nome}.\n¿Qué ha cambiado por ahí?',
    },
    {
      'pt-BR': 'Faz uns dias, né{, nome}?\nComo você está agora?',
      en: 'It\'s been a few days{, nome}.\nHow are you doing now?',
      es: 'Ya pasaron unos días{, nome}, ¿verdad?\n¿Cómo estás ahora?',
    },
    {
      'pt-BR': 'Olá{, nome}! Sem pressa.\nComo você chega hoje?',
      en: 'Hello{, nome}! Take your time.\nHow are you feeling today?',
      es: '¡Hola{, nome}! Sin prisa.\n¿Cómo llegas hoy?',
    },
    {
      'pt-BR': 'Voltou{, nome}!\nComo anda o coração?',
      en: 'You\'re back{, nome}!\nHow\'s your heart doing?',
      es: '¡Volviste{, nome}!\n¿Cómo anda el corazón?',
    },
  ],
  emocao: [
    {
      'pt-BR': 'Mais cedo foi {a emoção}.\nE agora, como está?',
      en: 'Earlier, you felt {a emoção}.\nHow do you feel now?',
      es: 'Antes sentiste {a emoção}.\n¿Cómo estás ahora?',
    },
    {
      'pt-BR': 'Ainda sentindo {a emoção}?\nOu algo mudou?',
      en: 'Still feeling {a emoção}?\nHas anything changed?',
      es: '¿Todavía sientes {a emoção}?\n¿O algo cambió?',
    },
    {
      'pt-BR': 'Como ficou {a emoção}\nde mais cedo?',
      en: 'What happened to {a emoção}\nyou felt earlier?',
      es: '¿Qué pasó con {a emoção}\nde hace un rato?',
    },
    {
      'pt-BR': '{A emoção} ainda está por aí?\nConta pra gente.',
      en: 'Is {a emoção} still around?\nTell us how you feel.',
      es: '¿Sigue por ahí {a emoção}?\nCuéntanos.',
    },
    {
      'pt-BR': 'Depois {da emoção} de hoje,\ncomo você está?',
      en: 'After feeling {da emoção} today,\nhow are you doing?',
      es: 'Después {da emoção} de hoy,\n¿cómo estás?',
    },
    {
      'pt-BR': 'Oi de novo{, nome}.\nAinda é {a emoção}?',
      en: 'Hi again{, nome}.\nIs it still {a emoção}?',
      es: 'Hola de nuevo{, nome}.\n¿Sigue siendo {a emoção}?',
    },
    {
      'pt-BR': 'Mais cedo você marcou {“emoção”}.\nE agora, como está?',
      en: 'Earlier, you picked {“emoção”}.\nHow do you feel now?',
      es: 'Antes elegiste {“emoção”}.\n¿Cómo estás ahora?',
    },
    {
      'pt-BR': 'Ainda em {“emoção”}?\nOu algo mudou?',
      en: 'Still feeling {“emoção”}?\nHas anything changed?',
      es: '¿Sigues en {“emoção”}?\n¿O algo cambió?',
    },
    {
      'pt-BR': 'Você registrou {“emoção”} hoje.\nComo está agora?',
      en: 'You logged {“emoção”} today.\nHow do you feel now?',
      es: 'Registraste {“emoção”} hoy.\n¿Cómo estás ahora?',
    },
    {
      'pt-BR': 'Depois de {“emoção”},\ncomo você está?',
      en: 'After {“emoção”},\nhow are you feeling?',
      es: 'Después de {“emoção”},\n¿cómo estás?',
    },
    {
      'pt-BR': '{“Emoção”} ainda vale?\nConta pra gente.',
      en: 'Does {“emoção”} still fit?\nTell us how you feel.',
      es: '¿Sigue encajando {“emoção”}?\nCuéntanos.',
    },
    {
      'pt-BR': 'Oi de novo{, nome}.\nAinda é {“emoção”}?',
      en: 'Hi again{, nome}.\nIs it still {“emoção”}?',
      es: 'Hola de nuevo{, nome}.\n¿Sigue siendo {“emoção”}?',
    },
  ],
  madrugada: [
    {
      'pt-BR': 'Sem sono{, nome}?\nComo você está?',
      en: 'Can\'t sleep{, nome}?\nHow are you doing?',
      es: '¿No te da sueño{, nome}?\n¿Cómo estás?',
    },
    {
      'pt-BR': 'A noite está longa?\nComo você se sente?',
      en: 'Is it a long night?\nHow are you feeling?',
      es: '¿Se está haciendo larga la noche?\n¿Cómo te sientes?',
    },
    {
      'pt-BR': 'Oi{, nome}. Tudo quieto por aí?\nComo você está?',
      en: 'Hi{, nome}. Quiet over there?\nHow are you doing?',
      es: 'Hola{, nome}. ¿Todo tranquilo por ahí?\n¿Cómo estás?',
    },
    {
      'pt-BR': 'Madrugada pede calma.\nO que você está sentindo?',
      en: 'It\'s a quiet time of night.\nWhat are you feeling?',
      es: 'La madrugada pide calma.\n¿Qué estás sintiendo?',
    },
    {
      'pt-BR': 'Ainda de pé{, nome}?\nComo está a cabeça?',
      en: 'Still up{, nome}?\nWhat\'s on your mind?',
      es: '¿Sigues sin dormir{, nome}?\n¿Qué tienes en mente?',
    },
  ],
  manha: [
    {
      'pt-BR': 'Bom dia{, nome}!\nComo você acordou?',
      en: 'Good morning{, nome}!\nHow did you feel when you woke up?',
      es: '¡Buenos días{, nome}!\n¿Cómo amaneciste?',
    },
    {
      'pt-BR': 'Bom dia{, nome}!\nComo você está hoje?',
      en: 'Good morning{, nome}!\nHow are you today?',
      es: '¡Buenos días{, nome}!\n¿Cómo estás hoy?',
    },
    {
      'pt-BR': 'Bom dia{, nome}!\nO que o dia está pedindo?',
      en: 'Good morning{, nome}!\nWhat do you need today?',
      es: '¡Buenos días{, nome}!\n¿Qué te pide el día?',
    },
    {
      'pt-BR': 'Manhã nova{, nome}.\nComo você chega nela?',
      en: 'A fresh morning{, nome}.\nHow are you starting it?',
      es: 'Una nueva mañana{, nome}.\n¿Cómo la empiezas?',
    },
    {
      'pt-BR': 'Bom dia{, nome}!\nComo foi a noite?',
      en: 'Good morning{, nome}!\nHow was your night?',
      es: '¡Buenos días{, nome}!\n¿Cómo estuvo la noche?',
    },
    {
      'pt-BR': 'Começando o dia{, nome}?\nComo você está?',
      en: 'Starting your day{, nome}?\nHow are you doing?',
      es: '¿Empiezas el día{, nome}?\n¿Cómo estás?',
    },
    {
      'pt-BR': 'Bom dia{, nome}!\nQual é o clima por dentro?',
      en: 'Good morning{, nome}!\nWhat\'s the weather like inside?',
      es: '¡Buenos días{, nome}!\n¿Qué tiempo hace por dentro?',
    },
  ],
  tarde: [
    {
      'pt-BR': 'Boa tarde{, nome}!\nComo está o dia?',
      en: 'Good afternoon{, nome}!\nHow\'s your day going?',
      es: '¡Buenas tardes{, nome}!\n¿Cómo va el día?',
    },
    {
      'pt-BR': 'Boa tarde{, nome}!\nComo você está agora?',
      en: 'Good afternoon{, nome}!\nHow are you feeling now?',
      es: '¡Buenas tardes{, nome}!\n¿Cómo estás ahora?',
    },
    {
      'pt-BR': 'Boa tarde{, nome}!\nO dia está sendo como?',
      en: 'Good afternoon{, nome}!\nWhat\'s today been like?',
      es: '¡Buenas tardes{, nome}!\n¿Cómo está yendo el día?',
    },
    {
      'pt-BR': 'Metade do dia já foi{, nome}.\nComo você está?',
      en: 'Half the day has gone by{, nome}.\nHow are you doing?',
      es: 'Ya pasó medio día{, nome}.\n¿Cómo estás?',
    },
    {
      'pt-BR': 'Boa tarde{, nome}!\nUma pausa pra sentir?',
      en: 'Good afternoon{, nome}!\nA moment to see how you feel?',
      es: '¡Buenas tardes{, nome}!\n¿Una pausa para sentir?',
    },
    {
      'pt-BR': 'Oi{, nome}! Como vai a tarde?\nE você, como está?',
      en: 'Hi{, nome}! How\'s your afternoon?\nHow about you?',
      es: '¡Hola{, nome}! ¿Cómo va la tarde?\n¿Y tú, cómo estás?',
    },
    {
      'pt-BR': 'Boa tarde{, nome}!\nO que ficou da manhã?',
      en: 'Good afternoon{, nome}!\nWhat\'s stayed with you from this morning?',
      es: '¡Buenas tardes{, nome}!\n¿Qué te quedó de la mañana?',
    },
  ],
  noite: [
    {
      'pt-BR': 'Boa noite{, nome}!\nComo foi o seu dia?',
      en: 'Good evening{, nome}!\nHow was your day?',
      es: '¡Buenas noches{, nome}!\n¿Cómo estuvo tu día?',
    },
    {
      'pt-BR': 'Boa noite{, nome}!\nComo você está agora?',
      en: 'Good evening{, nome}!\nHow are you feeling now?',
      es: '¡Buenas noches{, nome}!\n¿Cómo estás ahora?',
    },
    {
      'pt-BR': 'Boa noite{, nome}!\nO que ficou de hoje?',
      en: 'Good evening{, nome}!\nWhat\'s stayed with you today?',
      es: '¡Buenas noches{, nome}!\n¿Qué te queda de hoy?',
    },
    {
      'pt-BR': 'O dia está terminando{, nome}.\nComo você está?',
      en: 'The day is winding down{, nome}.\nHow are you doing?',
      es: 'El día se acaba{, nome}.\n¿Cómo estás?',
    },
    {
      'pt-BR': 'Boa noite{, nome}!\nComo chega o fim do dia?',
      en: 'Good evening{, nome}!\nHow are you feeling at the end of the day?',
      es: '¡Buenas noches{, nome}!\n¿Cómo llegas al final del día?',
    },
    {
      'pt-BR': 'Boa noite{, nome}!\nHora de desacelerar?',
      en: 'Good evening{, nome}!\nTime to slow down?',
      es: '¡Buenas noches{, nome}!\n¿Es hora de bajar el ritmo?',
    },
    {
      'pt-BR': 'Oi{, nome}! Dia longo?\nComo você se sente?',
      en: 'Hi{, nome}! Long day?\nHow are you feeling?',
      es: '¡Hola{, nome}! ¿Un día largo?\n¿Cómo te sientes?',
    },
  ],
  segunda: [
    {
      'pt-BR': 'Segunda-feira{, nome}.\nComo começa a semana?',
      en: 'It\'s Monday{, nome}.\nHow\'s the week starting?',
      es: 'Es lunes{, nome}.\n¿Cómo empieza la semana?',
    },
    {
      'pt-BR': 'Semana nova{, nome}!\nComo você chega nela?',
      en: 'A new week{, nome}!\nHow are you starting it?',
      es: '¡Una semana nueva{, nome}!\n¿Cómo la empiezas?',
    },
    {
      'pt-BR': 'Oi{, nome}! É segunda.\nO que a semana está pedindo?',
      en: 'Hi{, nome}! It\'s Monday.\nWhat do you need this week?',
      es: '¡Hola{, nome}! Es lunes.\n¿Qué te pide esta semana?',
    },
    {
      'pt-BR': 'Segunda de novo{, nome}.\nComo você está?',
      en: 'Monday again{, nome}.\nHow are you doing?',
      es: 'Otra vez lunes{, nome}.\n¿Cómo estás?',
    },
  ],
  sexta: [
    {
      'pt-BR': 'Sexta-feira{, nome}!\nComo foi a semana?',
      en: 'It\'s Friday{, nome}!\nHow was your week?',
      es: '¡Es viernes{, nome}!\n¿Cómo estuvo la semana?',
    },
    {
      'pt-BR': 'Chegou a sexta{, nome}.\nComo você está?',
      en: 'Friday\'s here{, nome}.\nHow are you doing?',
      es: 'Llegó el viernes{, nome}.\n¿Cómo estás?',
    },
    {
      'pt-BR': 'Oi{, nome}! É sexta.\nO que fica dessa semana?',
      en: 'Hi{, nome}! It\'s Friday.\nWhat will you take away from this week?',
      es: '¡Hola{, nome}! Es viernes.\n¿Qué te queda de esta semana?',
    },
    {
      'pt-BR': 'Sexta{, nome}!\nComo está o cansaço?',
      en: 'It\'s Friday{, nome}!\nHow tired are you feeling?',
      es: '¡Viernes{, nome}!\n¿Cómo va el cansancio?',
    },
  ],
  'fim-de-semana': [
    {
      'pt-BR': 'Fim de semana{, nome}!\nComo você está?',
      en: 'It\'s the weekend{, nome}!\nHow are you doing?',
      es: '¡Es fin de semana{, nome}!\n¿Cómo estás?',
    },
    {
      'pt-BR': 'Oi{, nome}! Dia de descanso?\nComo você se sente?',
      en: 'Hi{, nome}! A day to rest?\nHow are you feeling?',
      es: '¡Hola{, nome}! ¿Día de descanso?\n¿Cómo te sientes?',
    },
    {
      'pt-BR': 'Fim de semana chegou{, nome}.\nO que você quer sentir?',
      en: 'The weekend is here{, nome}.\nHow would you like to feel?',
      es: 'Llegó el fin de semana{, nome}.\n¿Cómo te gustaría sentirte?',
    },
    {
      'pt-BR': 'Sem pressa hoje{, nome}.\nComo você está?',
      en: 'No rush today{, nome}.\nHow are you doing?',
      es: 'Hoy no hay prisa{, nome}.\n¿Cómo estás?',
    },
    {
      'pt-BR': 'Oi{, nome}! Dia mais leve?\nComo está por dentro?',
      en: 'Hi{, nome}! An easier day?\nHow are you feeling inside?',
      es: '¡Hola{, nome}! ¿Un día más ligero?\n¿Cómo estás por dentro?',
    },
  ],
  geral: [
    {
      'pt-BR': 'Olá{, nome}!\nComo você está hoje?',
      en: 'Hello{, nome}!\nHow are you feeling today?',
      es: '¡Hola{, nome}!\n¿Cómo estás hoy?',
    },
    {
      'pt-BR': 'Oi{, nome}!\nComo você está agora?',
      en: 'Hi{, nome}!\nHow are you doing right now?',
      es: '¡Hola{, nome}!\n¿Cómo estás ahora?',
    },
    {
      'pt-BR': 'Olá{, nome}!\nO que você está sentindo?',
      en: 'Hello{, nome}!\nWhat are you feeling?',
      es: '¡Hola{, nome}!\n¿Qué estás sintiendo?',
    },
    {
      'pt-BR': 'Oi{, nome}! Respira um pouco.\nComo você está?',
      en: 'Hi{, nome}! Take a breath.\nHow are you doing?',
      es: '¡Hola{, nome}! Respira un poco.\n¿Cómo estás?',
    },
    {
      'pt-BR': 'Olá{, nome}!\nComo está o coração hoje?',
      en: 'Hello{, nome}!\nHow\'s your heart today?',
      es: '¡Hola{, nome}!\n¿Cómo anda el corazón hoy?',
    },
    {
      'pt-BR': 'Oi{, nome}!\nQual emoção está por perto?',
      en: 'Hi{, nome}!\nWhat emotion is close by?',
      es: '¡Hola{, nome}!\n¿Qué emoción anda cerca?',
    },
    {
      'pt-BR': 'Olá{, nome}!\nComo você chega aqui agora?',
      en: 'Hello{, nome}!\nHow are you feeling as you arrive?',
      es: '¡Hola{, nome}!\n¿Cómo llegas aquí?',
    },
    {
      'pt-BR': 'Oi{, nome}! Um segundo pra você.\nComo está?',
      en: 'Hi{, nome}! A second for yourself.\nHow are you?',
      es: '¡Hola{, nome}! Un segundo para ti.\n¿Cómo estás?',
    },
    {
      'pt-BR': 'Olá{, nome}!\nO que está passando por aí?',
      en: 'Hello{, nome}!\nWhat\'s going on for you?',
      es: '¡Hola{, nome}!\n¿Qué está pasando por ahí?',
    },
    {
      'pt-BR': 'Oi{, nome}!\nComo está a cabeça hoje?',
      en: 'Hi{, nome}!\nWhat\'s on your mind today?',
      es: '¡Hola{, nome}!\n¿Qué tienes en mente hoy?',
    },
  ],
} satisfies Record<string, readonly Readonly<Record<Idioma, string>>[]>;

export type ContextoSaudacao = keyof typeof saudacoes;
