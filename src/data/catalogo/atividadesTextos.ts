import type { Idioma } from '@/i18n';

type Traducao = Readonly<Record<Exclude<Idioma, 'pt-BR'>, string>>;
type TextosAtividade = {
  readonly titulo: Traducao;
  readonly resumo: Traducao;
  readonly blocos: Readonly<Partial<Record<string, Traducao>>>;
};

/** Os blocos são traduzidos pelo texto de origem, independente da posição na atividade. */
export const textosAtividades: Readonly<Partial<Record<string, TextosAtividade>>> = {
  's-genero-musical': {
    titulo: { en: 'Explore a new music genre and make a playlist', es: 'Explora un género musical nuevo y crea una lista de reproducción' },
    resumo: { en: 'Discover sounds you\'ve never heard and turn them into a playlist.', es: '¿Qué tal explorar lo que nunca has escuchado y armar una lista?' },
    blocos: {
      'Que tal explorar o que nunca ouviu e transformar isso em playlist? Escolher um gênero diferente de propósito tira você do piloto automático e transforma o tempo de tela em descoberta.':
        { en: 'Trying an unfamiliar genre on purpose takes you off autopilot and turns screen time into a chance to discover something.', es: 'Elegir a propósito un género distinto te saca del piloto automático y convierte el tiempo de pantalla en un descubrimiento.' },
      'Como fazer':
        { en: 'How to do it', es: 'Cómo hacerlo' },
      'Escolha um gênero que você nunca ouviu de propósito: jazz etíope, city pop, forró pé de serra…':
        { en: 'Pick a genre you\'ve never listened to on purpose: Ethiopian jazz, city pop, traditional forró…', es: 'Elige un género que nunca hayas escuchado a propósito: jazz etíope, city pop, forró tradicional…' },
      'Ouça um álbum inteiro do começo ao fim, sem pular faixas.':
        { en: 'Listen to a full album from start to finish without skipping any tracks.', es: 'Escucha un álbum entero de principio a fin, sin saltarte canciones.' },
      'Separe as cinco músicas que mais chamaram sua atenção.':
        { en: 'Pick the five tracks that caught your attention the most.', es: 'Separa las cinco canciones que más te llamaron la atención.' },
      'Monte a playlist e dê a ela um nome que lembre esse momento.':
        { en: 'Make a playlist and give it a name that reminds you of this moment.', es: 'Arma la lista y ponle un nombre que te recuerde este momento.' },
      'Peça uma indicação para alguém mais velho da família. Costuma render ótimas surpresas.':
        { en: 'Ask an older relative for a recommendation. It often leads to a good surprise.', es: 'Pídele una recomendación a un familiar mayor. Suele dar buenas sorpresas.' },
    },
  },
  's-tocar-de-ouvido': {
    titulo: { en: 'Try playing a song by ear, even if it\'s just the chorus', es: 'Intenta tocar una canción de oído, aunque sea solo el estribillo' },
    resumo: { en: 'Find the notes with an instrument or just your voice.', es: 'Con un instrumento o solo con la voz, busca las notas.' },
    blocos: {
      'Pegue um instrumento, ou só a voz, e procure as notas sem cifra.':
        { en: 'Pick up an instrument or use your voice and find the notes without looking at a chord chart.', es: 'Toma un instrumento o usa solo tu voz y busca las notas sin mirar los acordes.' },
      'Errar faz parte: o objetivo é prestar atenção no som, não acertar de primeira.':
        { en: 'Mistakes are part of it. Listen closely to the sound and give yourself time to find the notes.', es: 'Equivocarse es parte del proceso. Presta atención al sonido y date tiempo para encontrar las notas.' },
      'Quando achar o refrão, grave um áudio. Daqui a um mês, ouça de novo e repare no quanto você evoluiu.':
        { en: 'Once you\'ve found the chorus, record it. Listen again in a month and notice how far you\'ve come.', es: 'Cuando encuentres el estribillo, graba un audio. Vuelve a escucharlo dentro de un mes y fíjate cuánto avanzaste.' },
    },
  },
  's-disco-inteiro': {
    titulo: { en: 'Listen to a whole album without doing anything else', es: 'Escucha un álbum entero sin hacer nada más' },
    resumo: { en: 'Close your eyes and let the album play in order.', es: 'Cierra los ojos y deja que el álbum suene en orden.' },
    blocos: {
      'Deite, feche os olhos e deixe o álbum tocar na ordem que o artista pensou. Sem celular na mão, sem tarefas em paralelo: só você e a música.':
        { en: 'Lie down, close your eyes and let the album play in the order the artist chose. Put your phone down and leave your tasks for later. It\'s just you and the music.', es: 'Recuéstate, cierra los ojos y deja que el álbum suene en el orden que pensó el artista. Deja el celular y las tareas para después. Solo tú y la música.' },
      'Antes de dar o play':
        { en: 'Before you press play', es: 'Antes de darle al play' },
      'Escolher o álbum':
        { en: 'Choose the album', es: 'Elegir el álbum' },
      'Deixar o celular em outro cômodo':
        { en: 'Leave your phone in another room', es: 'Dejar el celular en otra habitación' },
      'Achar um lugar confortável':
        { en: 'Find somewhere comfortable', es: 'Buscar un lugar cómodo' },
      'Depois':
        { en: 'Afterward', es: 'Después' },
      'Anote numa frase como você se sentiu.':
        { en: 'Write one sentence about how you felt.', es: 'Anota en una frase cómo te sentiste.' },
    },
  },
  's-filme-outro-pais': {
    titulo: { en: 'Watch a film from a country you\'ve never visited', es: 'Mira una película de un país que nunca hayas visitado' },
    resumo: { en: 'Pick a place on the map and see how stories are told there.', es: 'Elige un lugar en el mapa y descubre cómo se cuentan historias allí.' },
    blocos: {
      'Um filme de outro país muda o ritmo, as cores e até o jeito de olhar o seu dia. Sorteie um lugar no mapa e procure um filme premiado de lá.':
        { en: 'A film from another country can change the pace, the colors and even the way you look at your day. Pick a place at random on the map and find an award-winning film from there.', es: 'Una película de otro país cambia el ritmo, los colores y hasta la forma de mirar tu día. Elige un lugar del mapa al azar y busca una película premiada de allí.' },
      'Algumas ideias para começar':
        { en: 'A few ideas to get you started', es: 'Algunas ideas para empezar' },
      'Irã: Abbas Kiarostami':
        { en: 'Iran: Abbas Kiarostami', es: 'Irán: Abbas Kiarostami' },
      'Coreia do Sul: Lee Chang-dong':
        { en: 'South Korea: Lee Chang-dong', es: 'Corea del Sur: Lee Chang-dong' },
      'Senegal: Ousmane Sembène':
        { en: 'Senegal: Ousmane Sembène', es: 'Senegal: Ousmane Sembène' },
      'Argentina: Lucrecia Martel':
        { en: 'Argentina: Lucrecia Martel', es: 'Argentina: Lucrecia Martel' },
      'Assista com legenda e sem o celular por perto. Depois, anote uma cena que você quer lembrar.':
        { en: 'Watch with subtitles and put your phone away. Then write down a scene you\'d like to remember.', es: 'Mírala con subtítulos y deja el celular lejos. Después, anota una escena que quieras recordar.' },
    },
  },
  's-filme-infancia': {
    titulo: { en: 'Rewatch a film from your childhood and notice what\'s changed', es: 'Vuelve a ver una película de tu infancia y fíjate en lo que cambió' },
    resumo: { en: 'It\'s the same film, but you\'re watching it with new eyes.', es: 'La película es la misma, pero tú la ves con otros ojos.' },
    blocos: {
      'O filme é o mesmo, mas quem assiste não é mais.':
        { en: 'The film is the same. The person watching it has changed.', es: 'La película es la misma. La persona que la mira ya cambió.' },
      'Rever uma história antiga é um jeito gostoso de perceber o quanto você mudou. De preferência, assista com alguém que também via esse filme com você.':
        { en: 'Revisiting an old story is a good way to notice how much you\'ve changed. If you can, watch with someone who used to watch it with you.', es: 'Volver a una historia antigua es una forma agradable de darte cuenta de cuánto has cambiado. Si puedes, mírala con alguien que también la veía contigo.' },
    },
  },
  's-sessao-curtas': {
    titulo: { en: 'Have a short film night with someone', es: 'Organiza una sesión de cortometrajes con alguien' },
    resumo: { en: 'Three short films, popcorn and a chat afterward.', es: 'Tres cortos, palomitas y una charla al final.' },
    blocos: {
      'Curtas cabem numa noite de semana e rendem boas conversas.':
        { en: 'Short films fit into a weeknight and make for good conversation.', es: 'Los cortos caben en una noche entre semana y dan para buenas conversaciones.' },
      'Como fazer':
        { en: 'How to do it', es: 'Cómo hacerlo' },
      'Convide alguém para a sessão.':
        { en: 'Invite someone to watch with you.', es: 'Invita a alguien a verlos contigo.' },
      'Escolham juntos três curtas de até 20 minutos.':
        { en: 'Choose three short films together, no more than 20 minutes each.', es: 'Elijan juntos tres cortos de hasta 20 minutos.' },
      'Depois de cada um, digam em uma palavra o que sentiram.':
        { en: 'After each one, each pick one word for how it made you feel.', es: 'Después de cada uno, digan en una palabra qué sintieron.' },
    },
  },
  's-ler-fora': {
    titulo: { en: 'Read 20 pages somewhere other than home', es: 'Lee 20 páginas en un lugar distinto de tu casa' },
    resumo: { en: 'A park, a café or the bus: change the scenery.', es: 'Una plaza, un café o el autobús: cambia de escenario.' },
    blocos: {
      'Lugares novos ajudam a manter a atenção na página. Uma praça, um café, o banco do ônibus: vale tudo, menos o sofá de sempre.':
        { en: 'New places can help you stay focused on the page. Try a park, a café or a seat on the bus. Give the usual couch a break.', es: 'Los lugares nuevos ayudan a mantener la atención en la página. Una plaza, un café o el asiento del autobús: cualquier lugar menos el sofá de siempre.' },
      'Coloque o celular no modo silencioso antes de abrir o livro.':
        { en: 'Put your phone on silent before opening the book.', es: 'Pon el celular en silencio antes de abrir el libro.' },
    },
  },
  's-livro-abandonado': {
    titulo: { en: 'Go back to a book you gave up on halfway through', es: 'Retoma un libro que dejaste a medias' },
    resumo: { en: 'Sometimes you just picked it up at the wrong time.', es: 'A veces no era el libro, sino el momento.' },
    blocos: {
      'Às vezes o livro não era o problema, era o momento. Dê uma nova chance e, se ainda não fizer sentido, tudo bem deixá-lo de lado de vez.':
        { en: 'Maybe you picked up the book at the wrong time. Give it another chance. If it still doesn\'t feel right, it\'s fine to put it down for good.', es: 'Tal vez empezaste el libro en el momento equivocado. Dale otra oportunidad y, si sigue sin convencerte, puedes dejarlo.' },
      'Combinado com você':
        { en: 'Make a deal with yourself', es: 'Haz un trato contigo' },
      'Releia o último capítulo que terminou.':
        { en: 'Reread the last chapter you finished.', es: 'Vuelve a leer el último capítulo que terminaste.' },
      'Leia 15 minutos antes de decidir.':
        { en: 'Read for 15 minutes before deciding.', es: 'Lee 15 minutos antes de decidir.' },
      'Se continuar, um capítulo por dia.':
        { en: 'If you keep going, read a chapter a day.', es: 'Si sigues, lee un capítulo al día.' },
    },
  },
  's-troca-livro': {
    titulo: { en: 'Swap books with a friend and talk them over', es: 'Intercambia un libro con alguien y hablen de él' },
    resumo: { en: 'Lend your favorite book and borrow someone else\'s.', es: 'Presta tu libro favorito y recibe el de alguien más.' },
    blocos: {
      'Ler o livro de quem a gente gosta é outra forma de se aproximar. Você empresta o seu preferido, recebe o preferido de alguém e combinam um café para conversar.':
        { en: 'Reading a book someone you care about loves is another way to get closer. Trade your favorite books and make a plan to talk about them over coffee.', es: 'Leer el libro favorito de alguien querido es otra forma de acercarse. Intercambien sus libros favoritos y queden para conversar con un café.' },
    },
  },
  's-carta-futuro': {
    titulo: { en: 'Write a letter to yourself a year from now', es: 'Escribe una carta para quien serás dentro de un año' },
    resumo: { en: 'Say how you\'re doing and what you hope for. Then put it away.', es: 'Cuenta cómo estás y qué esperas. Después, guárdala.' },
    blocos: {
      'Conte como está agora, o que espera e do que tem medo. Escreva sem se corrigir.':
        { en: 'Write about how you\'re doing, what you hope for and what scares you. Let yourself write without editing.', es: 'Cuenta cómo estás, qué esperas y qué te da miedo. Escribe sin corregirte.' },
      'Perguntas para puxar o fio':
        { en: 'Questions to get you started', es: 'Preguntas para empezar' },
      'O que ocupa sua cabeça hoje?':
        { en: 'What\'s on your mind today?', es: '¿Qué tienes en mente hoy?' },
      'O que você gostaria de ter aprendido até lá?':
        { en: 'What would you like to have learned by then?', es: '¿Qué te gustaría haber aprendido para entonces?' },
      'O que você não quer esquecer?':
        { en: 'What do you want to remember?', es: '¿Qué quieres recordar?' },
      'Feche a carta e marque no calendário o dia de abrir.':
        { en: 'Seal the letter and mark on your calendar when to open it.', es: 'Cierra la carta y marca en el calendario el día de abrirla.' },
    },
  },
  's-caminho-diario': {
    titulo: { en: 'Describe your daily route in ten lines', es: 'Describe en diez líneas el camino que haces a diario' },
    resumo: { en: 'Smells, sounds and people: there\'s more to the route than you notice.', es: 'Olores, sonidos, personas: el trayecto esconde detalles.' },
    blocos: {
      'Escrever sobre o trajeto de sempre treina o olhar para o que costuma passar no automático.':
        { en: 'Writing about a familiar route helps you notice things you usually pass on autopilot.', es: 'Escribir sobre el trayecto de siempre te ayuda a ver lo que suele pasar desapercibido.' },
      'No próximo trajeto, repare em três detalhes novos.':
        { en: 'On your next trip, look for three details you haven\'t noticed before.', es: 'En el próximo trayecto, fíjate en tres detalles nuevos.' },
      'Ao chegar, escreva dez linhas sobre o caminho.':
        { en: 'When you get there, write ten lines about the route.', es: 'Al llegar, escribe diez líneas sobre el camino.' },
      'Releia e sublinhe a frase de que mais gostou.':
        { en: 'Read it again and underline the sentence you liked best.', es: 'Vuelve a leerlo y subraya la frase que más te gustó.' },
    },
  },
  's-tabuleiro': {
    titulo: { en: 'Try a new board game with the people you live with', es: 'Juega a un juego de mesa nuevo con quienes viven contigo' },
    resumo: { en: 'Learning the rules together is already half the fun.', es: 'Aprender las reglas juntos ya es la mitad de la diversión.' },
    blocos: {
      'Vale qualquer jogo, do mais simples ao mais estratégico. Leiam as regras em voz alta e façam uma partida de teste antes da valendo.':
        { en: 'Any game will do, from an easy one to a strategy game. Read the rules aloud and play a practice round before you start for real.', es: 'Vale cualquier juego, desde el más sencillo hasta el más estratégico. Lean las reglas en voz alta y jueguen una partida de prueba antes de empezar de verdad.' },
    },
  },
  's-quebra-cabeca': {
    titulo: { en: 'Put together a 500-piece puzzle over the week', es: 'Arma un rompecabezas de 500 piezas durante la semana' },
    resumo: { en: 'Swap a few minutes of screen time for a few pieces each day.', es: 'Cambia unos minutos de pantalla por unas pocas piezas al día.' },
    blocos: {
      'Deixe a mesa montada e encaixe algumas peças sempre que bater a vontade de rolar a tela. É uma pausa com começo, meio e fim.':
        { en: 'Leave the puzzle set up on a table. Every time you feel like scrolling, fit in a few pieces. It\'s a break with a beginning, a middle and an end.', es: 'Deja el rompecabezas en la mesa. Cada vez que te den ganas de mirar el celular, encaja algunas piezas. Es una pausa con principio, desarrollo y final.' },
      'Comece pelas bordas.':
        { en: 'Start with the edges.', es: 'Empieza por los bordes.' },
    },
  },
  's-caminhada-sem-fone': {
    titulo: { en: 'Take a 20-minute walk without headphones', es: 'Da un paseo de 20 minutos sin auriculares' },
    resumo: { en: 'Just you, the rhythm of your steps and the sounds of the street.', es: 'Solo tú, el ritmo de tus pasos y los sonidos de la calle.' },
    blocos: {
      'Caminhar sem fone ajuda a desacelerar e a perceber o próprio corpo. Ao voltar, anote um som que você notou no caminho.':
        { en: 'Walking without headphones helps you slow down and notice your body. When you get back, write down one sound you noticed along the way.', es: 'Caminar sin auriculares te ayuda a bajar el ritmo y notar tu cuerpo. Al volver, anota un sonido que hayas oído en el camino.' },
    },
  },
  's-aula-danca': {
    titulo: { en: 'Try a dance class, even if it\'s online', es: 'Prueba una clase de baile, aunque sea en línea' },
    resumo: { en: 'You don\'t have to know how to dance. Just pick a rhythm.', es: 'No hace falta saber bailar. Solo elige un ritmo.' },
    blocos: {
      'O importante é se divertir, não acertar os passos. Afaste os móveis e dance até o fim, sem se julgar.':
        { en: 'Let yourself have fun even if you miss the steps. Move the furniture aside and keep dancing to the end without judging yourself.', es: 'Lo importante es divertirte, aunque no te salgan los pasos. Aparta los muebles y baila hasta el final, sin juzgarte.' },
    },
  },
  's-desenho-cego': {
    titulo: { en: 'Draw an object without looking at the paper', es: 'Dibuja un objeto sin mirar el papel' },
    resumo: { en: 'Eyes on the object, hand on the paper. How it turns out is beside the point.', es: 'Los ojos en el objeto, la mano en el papel. El resultado es lo de menos.' },
    blocos: {
      'O desenho cego (blind contour) treina a observação: você só olha para o objeto, nunca para a folha.':
        { en: 'Blind contour drawing trains your eye: look only at the object and keep your eyes off the page.', es: 'El dibujo de contorno a ciegas entrena la observación: mira solo el objeto, sin mirar la hoja.' },
      'Escolha um objeto simples, como uma caneca ou a sua mão.':
        { en: 'Choose a simple object, like a mug or your hand.', es: 'Elige un objeto sencillo, como una taza o tu mano.' },
      'Coloque o lápis no papel e não tire até terminar.':
        { en: 'Put your pencil on the paper and keep it there until you\'re done.', es: 'Pon el lápiz sobre el papel y no lo levantes hasta terminar.' },
      'Desenhe devagar, seguindo o contorno com os olhos.':
        { en: 'Draw slowly, following the outline with your eyes.', es: 'Dibuja despacio, siguiendo el contorno con los ojos.' },
      'Vai ficar torto. É exatamente esse o charme.':
        { en: 'It\'ll come out wonky. That\'s part of its charm.', es: 'Te va a salir torcido. Ahí está la gracia.' },
    },
  },
  's-foto-uma-cor': {
    titulo: { en: 'Photograph ten things of the same color around your neighborhood', es: 'Fotografía diez cosas del mismo color en tu barrio' },
    resumo: { en: 'Pick a color and go looking. Give each photo some thought.', es: 'Elige un color y sal a buscarlo. Piensa cada foto.' },
    blocos: {
      'Uma regra simples muda o jeito de olhar a rua: escolha uma cor e fotografe só o que for dela.':
        { en: 'One simple rule changes how you see the street: choose a color and photograph only things of that color.', es: 'Una regla sencilla cambia tu forma de mirar la calle: elige un color y fotografía solo cosas de ese color.' },
      'Escolher a cor':
        { en: 'Pick the color', es: 'Elegir el color' },
      'Dez fotos, sem apagar nenhuma':
        { en: 'Take ten photos without deleting any', es: 'Tomar diez fotos sin borrar ninguna' },
      'Montar um mosaico com as dez':
        { en: 'Make a collage with all ten', es: 'Armar un mosaico con las diez' },
    },
  },
  's-receita-familia': {
    titulo: { en: 'Cook a family recipe and ask about its story', es: 'Cocina una receta familiar y pregunta por su historia' },
    resumo: { en: 'Every family recipe has a story. Find out yours.', es: 'Cada receta familiar tiene una historia. Descubre la de la tuya.' },
    blocos: {
      'Ligue para alguém da família, peça a receita e, antes de anotar os ingredientes, pergunte de onde ela veio.':
        { en: 'Call a relative and ask for the recipe. Before you write down the ingredients, ask where it came from.', es: 'Llama a un familiar y pídele la receta. Antes de anotar los ingredientes, pregunta de dónde viene.' },
      'Ingredientes da conversa':
        { en: 'Ingredients for the conversation', es: 'Ingredientes para la conversación' },
      'Quem ensinou essa receita?':
        { en: 'Who taught you this recipe?', es: '¿Quién te enseñó esta receta?' },
      'Em que ocasiões ela aparecia?':
        { en: 'When would people make it?', es: '¿En qué ocasiones se preparaba?' },
      'Tem algum segredo que não está escrito?':
        { en: 'Is there a secret that\'s never written down?', es: '¿Hay algún secreto que no esté escrito?' },
      'Tire uma foto do prato pronto e mande para quem ensinou.':
        { en: 'Take a photo of the finished dish and send it to the person who taught you.', es: 'Toma una foto del plato listo y mándasela a quien te enseñó.' },
    },
  },
  's-muda-cozinha': {
    titulo: { en: 'Grow herbs in a bottle on your kitchen windowsill', es: 'Planta hierbas en una botella en la ventana de la cocina' },
    resumo: { en: 'Basil, parsley or chives: start with one.', es: 'Albahaca, perejil o cebollino: empieza por uno.' },
    blocos: {
      'Uma garrafa PET, um pouco de terra e luz da janela bastam para começar uma horta.':
        { en: 'A plastic bottle, a little soil and some light from the window are enough to start an herb garden.', es: 'Una botella de plástico, un poco de tierra y luz de la ventana bastan para empezar un huerto.' },
      'Corte a garrafa ao meio e faça furos no fundo.':
        { en: 'Cut the bottle in half and make holes in the bottom.', es: 'Corta la botella por la mitad y haz agujeros en el fondo.' },
      'Encha com terra e plante a muda.':
        { en: 'Fill it with soil and plant the seedling.', es: 'Llénala de tierra y planta el brote.' },
      'Regue um pouco todo dia de manhã.':
        { en: 'Give it a little water each morning.', es: 'Riégala un poco cada mañana.' },
    },
  },
  's-xadrez-final': {
    titulo: { en: 'Solve three chess puzzles before playing a game', es: 'Resuelve tres problemas de ajedrez antes de jugar una partida' },
    resumo: { en: 'Warming up first changes the way you play.', es: 'Calentar la mente primero cambia tu forma de jugar.' },
    blocos: {
      'Problemas de "mate em dois" são ótimos para treinar a visão do tabuleiro. Faça três, com calma, e só depois jogue uma partida.':
        { en: '“Mate in two” puzzles are a great way to practice seeing the board. Take your time with three of them, then play a game.', es: 'Los problemas de «mate en dos» sirven para entrenar la visión del tablero. Resuelve tres con calma y después juega una partida.' },
    },
  },
  's-meditacao-som': {
    titulo: { en: 'Meditate for five minutes while listening to the sounds around you', es: 'Medita cinco minutos prestando atención solo a los sonidos' },
    resumo: { en: 'Close your eyes and count how many different sounds you can hear.', es: 'Cierra los ojos y cuenta cuántos sonidos distintos oyes.' },
    blocos: {
      'Em vez de esvaziar a mente, dê uma tarefa a ela: perceber cada som ao redor, do mais alto ao mais baixinho.':
        { en: 'Give your mind a task: notice every sound around you, from the loudest to the quietest.', es: 'Dale una tarea a tu mente: notar cada sonido alrededor, del más fuerte al más suave.' },
      'Não precisa nomear os sons. Só perceber que eles estão ali.':
        { en: 'You can skip naming the sounds. Just notice they\'re there.', es: 'Puedes dejar los sonidos sin nombre. Solo nota que están ahí.' },
    },
  },
  's-idioma-musica': {
    titulo: { en: 'Learn the lyrics to a song in the language you\'re studying', es: 'Aprende la letra de una canción en el idioma que estudias' },
    resumo: { en: 'Singing is a fun way to practice the accent.', es: 'Cantar es una forma divertida de practicar el acento.' },
    blocos: {
      'Escolha uma música lenta.':
        { en: 'Choose a slow song.', es: 'Elige una canción lenta.' },
      'Leia a letra com a tradução ao lado.':
        { en: 'Read the lyrics with a translation alongside.', es: 'Lee la letra con la traducción al lado.' },
      'Cante junto até conseguir sem olhar.':
        { en: 'Sing along until you can do it without looking.', es: 'Canta hasta que puedas seguirla sin mirar.' },
    },
  },
  's-voluntariado-hora': {
    titulo: { en: 'Give an hour this week to a cause close to home', es: 'Dedica una hora de la semana a una causa cerca de casa' },
    resumo: { en: 'Libraries, shelters and community gardens need people.', es: 'Las bibliotecas, los refugios y los huertos comunitarios necesitan gente.' },
    blocos: {
      'Uma hora por semana já faz diferença. Procure projetos no seu bairro: bibliotecas comunitárias, abrigos de animais, hortas, cursinhos populares.':
        { en: 'An hour a week makes a difference. Look for neighborhood projects like community libraries, animal shelters, gardens and free tutoring programs.', es: 'Una hora a la semana ya marca la diferencia. Busca proyectos en tu barrio: bibliotecas comunitarias, refugios de animales, huertos o clases de apoyo gratuitas.' },
    },
  },
  's-podcast-caminhando': {
    titulo: { en: 'Swap a scroll through your feed for a podcast episode', es: 'Cambia un rato de redes por un episodio de pódcast' },
    resumo: { en: 'The next time you pick up your phone out of habit, press play.', es: 'La próxima vez que agarres el celular por costumbre, dale al play.' },
    blocos: {
      'Deixe três episódios baixados. Quando pegar o celular no automático, troque o feed por um deles.':
        { en: 'Download three episodes ahead of time. When you reach for your phone on autopilot, try one of those episodes instead of scrolling.', es: 'Deja tres episodios descargados. Cuando agarres el celular en automático, escucha uno de ellos en lugar de mirar las redes.' },
    },
  },
};
