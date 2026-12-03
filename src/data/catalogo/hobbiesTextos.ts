import type { Idioma } from '@/i18n';

import type { Categoria, CategoriaId, HobbyId, HobbyInfo } from './tipos';

type Localizado<T> = Readonly<Record<Exclude<Idioma, 'pt-BR'>, T>>;
type TextoCategoria = Pick<Categoria, 'nome' | 'descricao'>;
type TextoHobby = Pick<HobbyInfo, 'nome' | 'termos'>;

export const textosCategorias = {
  musica: {
    en: { nome: 'Music and sound', descricao: 'Listen, play, sing and collect.' },
    es: { nome: 'Música y sonido', descricao: 'Escuchar, tocar, cantar y coleccionar.' },
  },
  telas: {
    en: { nome: 'Film and video', descricao: 'Stories told through images.' },
    es: { nome: 'Cine y video', descricao: 'Historias contadas con imágenes.' },
  },
  artes: {
    en: { nome: 'Visual arts', descricao: 'Draw, paint and take photos.' },
    es: { nome: 'Artes visuales', descricao: 'Dibujar, pintar y tomar fotos.' },
  },
  palavras: {
    en: { nome: 'Reading, writing and languages', descricao: 'Read, write and learn new ways to speak.' },
    es: { nome: 'Lectura, escritura e idiomas', descricao: 'Leer, escribir y aprender otras formas de hablar.' },
  },
  jogos: {
    en: { nome: 'Games and challenges', descricao: 'Play on your own or with others.' },
    es: { nome: 'Juegos y retos', descricao: 'Para jugar a solas o en compañía.' },
  },
  maos: {
    en: { nome: 'Hands-on hobbies', descricao: 'Build, repair, cook and code.' },
    es: { nome: 'Manos a la obra', descricao: 'Construir, reparar, cocinar y programar.' },
  },
  corpo: {
    en: { nome: 'Body and movement', descricao: 'Move your body and breathe easier.' },
    es: { nome: 'Cuerpo y movimiento', descricao: 'Mover el cuerpo y respirar mejor.' },
  },
  pessoas: {
    en: { nome: 'With other people', descricao: 'Get together, perform and lend a hand.' },
    es: { nome: 'Con otras personas', descricao: 'Reunirse, actuar y echar una mano.' },
  },
  natureza: {
    en: { nome: 'Nature and discovery', descricao: 'Get outdoors, observe and care for nature.' },
    es: { nome: 'Naturaleza y descubrimiento', descricao: 'Salir, observar y cuidar la naturaleza.' },
  },
  meus: {
    en: { nome: 'Created by you', descricao: 'Hobbies you\'ve added.' },
    es: { nome: 'Creados por ti', descricao: 'Los pasatiempos que agregaste.' },
  },
} satisfies Record<CategoriaId, Localizado<TextoCategoria>>;

export const textosHobbies: Readonly<Partial<Record<HobbyId, Localizado<TextoHobby>>>> = {
  musica: {
    en: { nome: 'Music', termos: ['listening to music', 'playlists', 'albums'] },
    es: { nome: 'Música', termos: ['escuchar música', 'listas de reproducción', 'álbumes'] },
  },
  instrumento: {
    en: { nome: 'Playing an instrument', termos: ['acoustic guitar', 'guitar', 'bass', 'ukulele'] },
    es: { nome: 'Tocar un instrumento', termos: ['guitarra', 'bajo', 'ukelele'] },
  },
  piano: {
    en: { nome: 'Piano and keyboard' },
    es: { nome: 'Piano y teclado' },
  },
  percussao: {
    en: { nome: 'Drums and percussion', termos: ['drumming', 'cajón'] },
    es: { nome: 'Batería y percusión', termos: ['tambores', 'cajón'] },
  },
  canto: {
    en: { nome: 'Singing', termos: ['choir', 'karaoke'] },
    es: { nome: 'Canto', termos: ['cantar', 'coro', 'karaoke'] },
  },
  discotecagem: {
    en: { nome: 'DJing', termos: ['DJ', 'mixing'] },
    es: { nome: 'Mezcla musical', termos: ['DJ', 'mezclar', 'pinchar discos'] },
  },
  vinil: {
    en: { nome: 'Collecting records', termos: ['vinyl', 'LP'] },
    es: { nome: 'Coleccionar discos', termos: ['vinilo', 'LP'] },
  },
  podcasts: {
    en: { nome: 'Podcasts', termos: ['listening to podcasts', 'recording podcasts'] },
    es: { nome: 'Pódcast', termos: ['podcasts', 'escuchar pódcast', 'grabar pódcast'] },
  },
  cinema: {
    en: { nome: 'Film', termos: ['movies', 'cinema'] },
    es: { nome: 'Cine', termos: ['películas'] },
  },
  series: {
    en: { nome: 'TV shows', termos: ['series'] },
    es: { nome: 'Series', termos: ['televisión'] },
  },
  videos: {
    en: { nome: 'Making videos', termos: ['vlog', 'short films', 'editing'] },
    es: { nome: 'Hacer videos', termos: ['vlog', 'cortometraje', 'edición'] },
  },
  desenho: {
    en: { nome: 'Drawing', termos: ['doodling', 'sketching'] },
    es: { nome: 'Dibujo', termos: ['garabatos', 'bocetos'] },
  },
  pintura: {
    en: { nome: 'Painting', termos: ['watercolor', 'canvas', 'acrylic'] },
    es: { nome: 'Pintura', termos: ['acuarela', 'lienzo', 'acrílico'] },
  },
  grafite: {
    en: { nome: 'Graffiti and lettering' },
    es: { nome: 'Grafiti y lettering', termos: ['rotulación'] },
  },
  ilustracao: {
    en: { nome: 'Digital illustration' },
    es: { nome: 'Ilustración digital' },
  },
  caligrafia: {
    en: { nome: 'Calligraphy' },
    es: { nome: 'Caligrafía' },
  },
  colagem: {
    en: { nome: 'Collage', termos: ['scrapbooking'] },
    es: { nome: 'Collage', termos: ['álbum de recortes', 'scrapbook'] },
  },
  design: {
    en: { nome: 'Graphic design' },
    es: { nome: 'Diseño gráfico' },
  },
  fotografia: {
    en: { nome: 'Photography', termos: ['photos'] },
    es: { nome: 'Fotografía', termos: ['fotos'] },
  },
  'foto-analogica': {
    en: { nome: 'Film photography', termos: ['analog photography', 'Polaroid', '35 mm film'] },
    es: { nome: 'Fotografía analógica', termos: ['Polaroid', 'película de 35 mm'] },
  },
  leitura: {
    en: { nome: 'Reading', termos: ['books'] },
    es: { nome: 'Lectura', termos: ['libros'] },
  },
  audiolivros: {
    en: { nome: 'Audiobooks' },
    es: { nome: 'Audiolibros' },
  },
  escrita: {
    en: { nome: 'Writing', termos: ['short stories'] },
    es: { nome: 'Escritura', termos: ['cuentos', 'escribir'] },
  },
  poesia: {
    en: { nome: 'Poetry' },
    es: { nome: 'Poesía' },
  },
  diario: {
    en: { nome: 'Journaling', termos: ['diary'] },
    es: { nome: 'Escribir un diario', termos: ['diario personal', 'journaling'] },
  },
  idiomas: {
    en: { nome: 'Languages', termos: ['English', 'Spanish', 'French'] },
    es: { nome: 'Idiomas', termos: ['inglés', 'español', 'francés'] },
  },
  libras: {
    en: { nome: 'Brazilian Sign Language', termos: ['Libras', 'sign language'] },
    es: { nome: 'Lengua de señas brasileña', termos: ['Libras', 'lengua de señas'] },
  },
  jogos: {
    en: { nome: 'Gaming', termos: ['video games'] },
    es: { nome: 'Videojuegos', termos: ['juegos'] },
  },
  xadrez: {
    en: { nome: 'Chess' },
    es: { nome: 'Ajedrez' },
  },
  tabuleiro: {
    en: { nome: 'Board games' },
    es: { nome: 'Juegos de mesa' },
  },
  cartas: {
    en: { nome: 'Card games', termos: ['playing cards', 'truco', 'canasta'] },
    es: { nome: 'Juegos de cartas', termos: ['baraja', 'truco', 'canasta'] },
  },
  rpg: {
    en: { nome: 'Role-playing games', termos: ['RPG', 'D&D', 'tabletop'] },
    es: { nome: 'Juegos de rol', termos: ['RPG', 'D&D', 'mesa'] },
  },
  'quebra-cabeca': {
    en: { nome: 'Jigsaw puzzles', termos: ['puzzles'] },
    es: { nome: 'Rompecabezas', termos: ['puzles'] },
  },
  retro: {
    en: { nome: 'Retro games', termos: ['arcade'] },
    es: { nome: 'Juegos retro', termos: ['máquinas recreativas', 'arcade'] },
  },
  magica: {
    en: { nome: 'Magic tricks', termos: ['illusions'] },
    es: { nome: 'Magia', termos: ['ilusionismo', 'trucos'] },
  },
  cubo: {
    en: { nome: 'Rubik\'s cube', termos: ['speedcubing'] },
    es: { nome: 'Cubo de Rubik', termos: ['cubo mágico'] },
  },
  programacao: {
    en: { nome: 'Programming', termos: ['coding', 'apps'] },
    es: { nome: 'Programación', termos: ['código', 'aplicaciones'] },
  },
  eletronica: {
    en: { nome: 'Electronics', termos: ['Arduino', 'robotics'] },
    es: { nome: 'Electrónica', termos: ['Arduino', 'robótica'] },
  },
  montar: {
    en: { nome: 'Model building', termos: ['LEGO', 'scale models'] },
    es: { nome: 'Montar y construir', termos: ['LEGO', 'maquetas'] },
  },
  marcenaria: {
    en: { nome: 'Woodworking and DIY', termos: ['repairs', 'carpentry'] },
    es: { nome: 'Carpintería y bricolaje', termos: ['hazlo tú mismo', 'reparaciones'] },
  },
  culinaria: {
    en: { nome: 'Cooking', termos: ['recipes', 'baking'] },
    es: { nome: 'Cocina', termos: ['cocinar', 'recetas', 'repostería'] },
  },
  costura: {
    en: { nome: 'Sewing and knitting', termos: ['crochet', 'embroidery'] },
    es: { nome: 'Costura y tejido', termos: ['ganchillo', 'croché', 'bordado'] },
  },
  ceramica: {
    en: { nome: 'Ceramics', termos: ['clay', 'pottery', 'sculpting'] },
    es: { nome: 'Cerámica', termos: ['arcilla', 'modelado'] },
  },
  atividade: {
    en: { nome: 'Exercise', termos: ['workouts', 'gym', 'physical activity'] },
    es: { nome: 'Actividad física', termos: ['ejercicio', 'gimnasio'] },
  },
  natacao: {
    en: { nome: 'Swimming' },
    es: { nome: 'Natación' },
  },
  caminhada: {
    en: { nome: 'Walking' },
    es: { nome: 'Caminar', termos: ['caminata'] },
  },
  danca: {
    en: { nome: 'Dancing', termos: ['forró', 'samba', 'ballet'] },
    es: { nome: 'Baile', termos: ['forró', 'samba', 'ballet'] },
  },
  corrida: {
    en: { nome: 'Running' },
    es: { nome: 'Correr', termos: ['carrera'] },
  },
  meditacao: {
    en: { nome: 'Meditation', termos: ['breathing', 'mindfulness'] },
    es: { nome: 'Meditación', termos: ['respiración', 'atención plena', 'mindfulness'] },
  },
  yoga: {
    en: { nome: 'Yoga' },
    es: { nome: 'Yoga' },
  },
  ciclismo: {
    en: { nome: 'Cycling', termos: ['biking', 'bicycle'] },
    es: { nome: 'Ciclismo', termos: ['bicicleta', 'pedalear'] },
  },
  voluntariado: {
    en: { nome: 'Volunteering', termos: ['nonprofit', 'helping'] },
    es: { nome: 'Voluntariado', termos: ['ONG', 'ayudar'] },
  },
  teatro: {
    en: { nome: 'Theater', termos: ['theatre'] },
    es: { nome: 'Teatro' },
  },
  comedia: {
    en: { nome: 'Comedy and improv', termos: ['stand-up'] },
    es: { nome: 'Comedia e improvisación', termos: ['stand-up', 'monólogos'] },
  },
  encontros: {
    en: { nome: 'Hosting get-togethers', termos: ['parties', 'dinners'] },
    es: { nome: 'Organizar reuniones', termos: ['fiestas', 'cenas'] },
  },
  jardinagem: {
    en: { nome: 'Gardening', termos: ['plants', 'vegetable garden'] },
    es: { nome: 'Jardinería', termos: ['plantas', 'huerto'] },
  },
  pets: {
    en: { nome: 'Pets', termos: ['dog', 'cat'] },
    es: { nome: 'Mascotas', termos: ['perro', 'gato'] },
  },
  passaros: {
    en: { nome: 'Birdwatching', termos: ['birding'] },
    es: { nome: 'Observar aves', termos: ['pájaros'] },
  },
  colecionismo: {
    en: { nome: 'Collecting', termos: ['stamps', 'coins'] },
    es: { nome: 'Coleccionismo', termos: ['sellos', 'monedas'] },
  },
  'explorar-cidade': {
    en: { nome: 'Exploring the city', termos: ['outings', 'museums'] },
    es: { nome: 'Explorar la ciudad', termos: ['paseos', 'museos'] },
  },
  viagens: {
    en: { nome: 'Travel' },
    es: { nome: 'Viajes' },
  },
  trilhas: {
    en: { nome: 'Hiking and camping', termos: ['trails'] },
    es: { nome: 'Senderismo y campamento', termos: ['rutas', 'acampar'] },
  },
  astronomia: {
    en: { nome: 'Astronomy', termos: ['stars', 'sky'] },
    es: { nome: 'Astronomía', termos: ['estrellas', 'cielo'] },
  },
};
