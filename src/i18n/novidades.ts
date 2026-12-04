import type { Idioma } from '@/i18n';

// Somente textos dos seeds publicados: versão e texto original identificam cada tradução.
// Alterações feitas na nuvem e versões futuras continuam aparecendo como foram escritas.
const traducoes: Record<string, Record<string, [string, string]>> = {
  '1.1.0': {
    'Mais respiro e pausas que valem': ['More room to breathe and pauses that count', 'Más respiro y pausas que cuentan'],
    'Depois de escolher não abrir um app na pausa, ele fica fechado por 5 minutos. Dá para mudar o tempo ou desligar em Ajustes → Pausa e lembretes.': ['After you choose not to open an app during a pause, it stays closed for 5 minutes. Change the time or turn this off in Settings → Pause and reminders.', 'Después de decidir no abrir una app durante la pausa, permanece cerrada 5 minutos. Puedes cambiar el tiempo o desactivarlo en Ajustes → Pausa y recordatorios.'],
    'Sair de uma pausa leva para a tela inicial do celular, não para o Consi.': ['Leaving a pause takes you to your phone’s home screen, not Consi.', 'Al salir de una pausa vuelves a la pantalla de inicio del teléfono, no a Consi.'],
    'O botão do timer da pausa agora enche junto com os segundos.': ['The pause timer button now fills as the seconds pass.', 'El botón del temporizador de la pausa ahora se llena a medida que pasan los segundos.'],
    'Lembretes e avisos da pausa aparecem na tela, não só tocam.': ['Pause reminders and alerts appear on screen instead of only making a sound.', 'Los recordatorios y avisos de la pausa aparecen en pantalla, no solo suenan.'],
    'Pergunta do dia por notificação, nos dias e no horário que você escolher (ajustes do Diário).': ['Get the question of the day by notification on the days and at the time you choose (Journal settings).', 'Recibe la pregunta del día por notificación los días y a la hora que elijas (ajustes del Diario).'],
    'Mais de 50 perguntas do dia no Diário, e a Página de hoje também na linha do tempo.': ['More than 50 questions of the day in the Journal, and Today’s page is now in the timeline too.', 'Más de 50 preguntas del día en el Diario, y la Página de hoy también en la línea de tiempo.'],
    'Sua semana virou uma linha do tempo do dia, com filtros de emoções e escolhas e Ver mais.': ['Your week is now a daily timeline, with emotion and choice filters and a See more option.', 'Tu semana ahora es una línea de tiempo del día, con filtros de emociones y decisiones y la opción Ver más.'],
    'Toque na sua foto no topo para tirar uma selfie ou escolher da galeria.': ['Tap your photo at the top to take a selfie or choose one from your gallery.', 'Toca tu foto en la parte superior para tomar una selfie o elegir una de la galería.'],
    'Para você abre em Todos, com sugestões de todos os seus hobbies, e dá para sugerir uma atividade quando elas acabam.': ['For you opens on All, with suggestions from all your hobbies, and you can suggest an activity when they run out.', 'Para ti abre en Todos, con sugerencias de todos tus hobbies, y puedes sugerir una actividad cuando se agoten.'],
    'Personalizar ficou mais visual: aparência e ícone lado a lado, texto em 5 tamanhos e a aba inicial no meio da barra.': ['Personalization is more visual: appearance and icon side by side, five text sizes, and the home tab in the middle of the bar.', 'Personalizar es más visual: apariencia e icono lado a lado, cinco tamaños de texto y la pestaña de inicio en el centro de la barra.'],
    'Mais espaço entre as coisas em todo o app, e menos títulos repetidos em Ajustes.': ['More space throughout the app and fewer repeated titles in Settings.', 'Más espacio en toda la app y menos títulos repetidos en Ajustes.'],
    'No pé de Ajustes, quantos dias do piloto já foram e o formulário no fim da semana.': ['At the bottom of Settings, see how many pilot days have passed and the form at the end of the week.', 'Al pie de Ajustes, consulta cuántos días del piloto han pasado y el formulario al final de la semana.'],
  },
  '1.3.0': {
    'Ideias da comunidade e um app mais leve': ['Community ideas and a lighter app', 'Ideas de la comunidad y una app más ligera'],
    'Atividades que alguém publica para a comunidade aparecem na hora no Para você de quem tem o mesmo hobby.': ['Activities published to the community appear immediately in For you for people with the same hobby.', 'Las actividades publicadas para la comunidad aparecen al instante en Para ti para quienes tienen el mismo hobby.'],
    'O Consi ficou bem menor para baixar e instalar.': ['Consi is much smaller to download and install.', 'Consi ocupa mucho menos al descargarlo e instalarlo.'],
    'Mudanças pequenas chegam sozinhas ao abrir o app, sem baixar a versão inteira de novo.': ['Small changes arrive automatically when you open the app, without downloading the entire version again.', 'Los cambios pequeños llegan automáticamente al abrir la app, sin descargar de nuevo la versión completa.'],
  },
  '1.3.2': {
    'O nome Consi em toda parte': ['The Consi name everywhere', 'El nombre Consi en todas partes'],
    'O ícone do app, a tela de abertura e as notificações agora mostram o nome Consi completo.': ['The app icon, opening screen and notifications now show the full Consi name.', 'El icono de la app, la pantalla de apertura y las notificaciones ahora muestran el nombre completo de Consi.'],
    'O topo do Início ficou igual ao de Hobbies, com o logo no mesmo lugar.': ['The top of Home now matches Hobbies, with the logo in the same place.', 'La parte superior de Inicio ahora coincide con la de Hobbies, con el logo en el mismo lugar.'],
    'Algumas atividades do Para você não abriam ao tocar. Agora o card todo abre a atividade.': ['Some activities in For you did not open when tapped. Now tapping anywhere on the card opens the activity.', 'Algunas actividades de Para ti no se abrían al tocarlas. Ahora toda la tarjeta abre la actividad.'],
  },
  '2.0.0': {
    'Um Consi novo, mais calmo': ['A new, calmer Consi', 'Un Consi nuevo, más tranquilo'],
    'Visual novo: fundos com textura que se movem devagar e mudam de cor com a emoção do seu dia.': ['A new look: textured backgrounds that move slowly and change color with the emotion of your day.', 'Un nuevo diseño: fondos con textura que se mueven lentamente y cambian de color con la emoción de tu día.'],
    'A espiral é a nova marca do Consi, no app, no ícone, na abertura e nas notificações.': ['The spiral is Consi’s new mark, in the app, icon, opening screen and notifications.', 'La espiral es la nueva marca de Consi, en la app, el icono, la pantalla de apertura y las notificaciones.'],
    'Escolha a duração da pausa girando uma roda, e o Cuidar tempo ganhou intervalos curtos e duração do seu jeito.': ['Choose your pause duration by turning a wheel, and screen-time care now offers short breaks and a duration of your choice.', 'Elige la duración de la pausa girando una rueda, y Cuidar tiempo ahora tiene descansos cortos y una duración a tu medida.'],
    'Atividades salvas ganharam atalho para a agenda.': ['Saved activities now have a shortcut to the calendar.', 'Las actividades guardadas ahora tienen un acceso directo a la agenda.'],
    'Letras mais leves, mais espaço nas telas e mais contraste sobre os fundos, nos modos claro e escuro.': ['Lighter typography, more space on screen and better contrast against backgrounds in light and dark modes.', 'Tipografía más ligera, más espacio en pantalla y más contraste sobre los fondos, en modo claro y oscuro.'],
    'O timer flutuante segue o tema do celular, troca de formato com um toque e avisa nos últimos 15 segundos.': ['The floating timer follows your phone’s theme, changes shape with a tap and alerts you during the last 15 seconds.', 'El temporizador flotante sigue el tema del teléfono, cambia de forma con un toque y avisa durante los últimos 15 segundos.'],
    'Widgets com o visual novo, e em Ajustes você escolhe entre o ícone do Consi e o da sua emoção.': ['Widgets have the new look, and in Settings you can choose between the Consi icon and your emotion icon.', 'Los widgets tienen el nuevo diseño y en Ajustes puedes elegir entre el icono de Consi y el de tu emoción.'],
    'Emoções com uma escala principal mais simples.': ['Emotions now have a simpler main scale.', 'Las emociones ahora tienen una escala principal más sencilla.'],
    'A pausa não deixa mais passar ao voltar pelos Aplicativos recentes e fecha o app quando termina.': ['The pause can no longer be bypassed through Recent apps and closes the app when it ends.', 'La pausa ya no se puede evitar volviendo desde Aplicaciones recientes y cierra la app cuando termina.'],
    'O botão Voltar do celular leva de volta à pausa, e o timer flutuante volta depois do intervalo.': ['Your phone’s Back button returns to the pause, and the floating timer returns after the break.', 'El botón Atrás del teléfono vuelve a la pausa y el temporizador flotante regresa después del descanso.'],
    'O Diário fica desbloqueado enquanto o app está aberto, e o teclado não cobre mais os campos.': ['The Journal stays unlocked while the app is open, and the keyboard no longer covers the fields.', 'El Diario permanece desbloqueado mientras la app está abierta y el teclado ya no tapa los campos.'],
    'Frases do destaque do Início não são mais cortadas.': ['Featured quotes on Home are no longer cut off.', 'Las frases destacadas de Inicio ya no se cortan.'],
  },
};

export function traduzirNovidade(idioma: Idioma, versao: string, texto: string): string {
  if (idioma === 'pt-BR') return texto;
  return traducoes[versao]?.[texto]?.[idioma === 'en' ? 0 : 1] ?? texto;
}
