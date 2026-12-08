import type { Idioma } from '@/i18n';
import { ID_LIVRE, MENSAGENS_PRONTAS, MODOS, type Grupo, type Modo } from '@/data/gruposHome';
import type { PeriodoFilosofico } from '@/data/frases';

const textos = {
  en: {
    'Novo grupo': 'New group', 'Grupo': 'Group', 'Trocar o ícone do grupo': 'Change group icon', 'Livre': 'Ungrouped',
    'Fixado · os apps que não estão em nenhum grupo': 'Pinned · apps not in any group', 'Nome do grupo': 'Group name',
    'Ex.: Trabalho, Música, Estudos': 'E.g. Work, Music, Study', 'Regra': 'Rule',
    'Os apps deste grupo abrem direto, sem pausa nem lembretes. Bom para o que te faz bem.': 'Apps in this group open directly, without pauses or reminders. Good for what makes you feel good.',
    'Lembrar a cada': 'Remind me every', 'Uma notificação enquanto você usa os apps deste grupo.': 'A notification while you use apps in this group.',
    'Personalizado': 'Custom', 'Personalizar': 'Customize', 'editar': 'edit', 'Se você ignorar o lembrete': 'If you ignore the reminder',
    'Só reiniciar o timer': 'Just restart the timer', 'O lembrete volta depois do mesmo intervalo.': 'The reminder returns after the same interval.',
    'Levar para a pausa': 'Go to the pause', 'Você passa pela pausa antes de continuar no app.': 'You take a pause before continuing in the app.',
    'Tempo de pausa': 'Pause duration', 'Quanto tempo você espera antes de poder abrir o app.': 'How long you wait before opening the app.',
    'Mensagem da pausa': 'Pause message', 'Frases filosóficas, uma a cada pausa': 'Philosophical quotes, one per pause', 'frases filosóficas': 'philosophical quotes', 'Trocar': 'Change',
    'Timer no app': 'In-app timer', 'Mostra quanto falta para o próximo lembrete enquanto você usa o app.': 'Shows the time until the next reminder while you use the app.',
    'Mostra quanto falta do tempo que você escolheu depois da pausa.': 'Shows the time left from the duration you chose after the pause.',
    'Aplicativos': 'Apps', 'Os apps sem grupo ficam aqui. Para tirar um app do Livre, adicione-o a outro grupo.': 'Apps without a group stay here. To remove an app from Ungrouped, add it to another group.',
    'Cada app fica em um grupo só. Os que você tirar daqui deixam de ser pausados.': 'Each app belongs to one group. Apps removed from here are no longer paused.', 'Tempo fixo': 'Fixed time', 'Abre sem pausa': 'Opens without a pause', 'Abre por {n} min': 'Opens for {n} min', 'Pergunta o tempo': 'Asks for the time', 'Tirar do grupo': 'Remove from group', 'Pronto': 'Done', 'Toque num app para escolher o tempo depois da pausa ou tirá-lo do grupo.': 'Tap an app to choose its time after the pause or remove it from the group.', 'Perguntar': 'Ask', 'Com um tempo fixo, depois da pausa o app abre direto por esse tempo, sem perguntar.': 'With a fixed time, after the pause the app opens for that time without asking.',
    'Todos os seus apps já estão em algum grupo.': 'All your apps are already in a group.', 'Nenhum app neste grupo ainda.': 'No apps in this group yet.',
    'Adicionar apps': 'Add apps', 'Desfazer grupo': 'Delete group', 'Criar grupo': 'Create group', 'Salvar': 'Save', 'Cancelar': 'Cancel', 'Desfazer este grupo?': 'Delete this group?',
    'PRÉVIA DA PAUSA': 'PAUSE PREVIEW', 'Menos': 'Minus', 'Mais': 'Plus', 'segundos': 'seconds', 'minuto': 'minute', 'minutos': 'minutes', 'Usar': 'Use',
    'Mensagem da pausa.': 'Pause message.', 'Aparece na pausa, antes de abrir o app.': 'Shown during the pause, before opening the app.', 'Frases filosóficas': 'Philosophical quotes',
    'uma frase diferente a cada pausa': 'a different quote for each pause', 'Uma frase diferente a cada pausa. Toque em ••• para escolher o período.': 'A different quote for each pause. Tap ••• to choose a period.',
    'Escolher o período das frases': 'Choose the quote period', 'PERÍODO DAS FRASES': 'QUOTE PERIOD', 'Todos os períodos': 'All periods',
    'Ou escreva a sua': 'Or write your own', 'Ex.: Lembra do que você combinou com você?': 'E.g. Remember what you promised yourself?', 'Usar minha mensagem': 'Use my message',
    'Cada app fica em um grupo só.': 'Each app belongs to one group.', 'Buscar app': 'Search apps', 'Carregando os apps do celular…': 'Loading apps on your phone…',
    'No Livre': 'In Ungrouped', 'Sem pausa': 'No pause', 'Neste grupo': 'In this group', 'Confirmar': 'Confirm',
    'Timer flutuante no app': 'Floating in-app timer', 'Fica por cima do app. Arraste para mudar de lugar ou solte no X para esconder; o tempo continua na notificação.': 'Appears over the app. Drag to move it or drop it on the X to hide it; the time remains in the notification.',
    'O tempo aparece na notificação do Consi, no topo do celular.': 'The time appears in the Consi notification at the top of your phone.', 'Estilo': 'Style', 'Pílula': 'Pill', 'Faixa': 'Bar', 'Bolha': 'Bubble',
    'Ícone do grupo': 'Group icon', 'Buscar ícone': 'Search icons', 'Nenhum ícone com esse nome.': 'No icons with that name.', 'Todos': 'All',
    'Lazer': 'Leisure', 'Música e vídeo': 'Music and video', 'Leitura e escrita': 'Reading and writing', 'Trabalho e estudo': 'Work and study', 'Arte': 'Art', 'Bem-estar': 'Well-being',
    'Seus aplicativos': 'Your apps', 'Escolher quais grupos aparecem': 'Choose which groups appear', 'Nenhum app': 'No apps', 'Agrupe novos aplicativos': 'Group new apps',
    'Ajustes': 'Settings', 'Grupos na Home': 'Groups on Home', 'Escolha quais grupos aparecem em Seus aplicativos. As regras continuam valendo para os grupos escondidos.': 'Choose which groups appear in Your apps. Rules still apply to hidden groups.', 'Apps fora dos grupos': 'Apps outside groups',
  },
  es: {
    'Novo grupo': 'Nuevo grupo', 'Grupo': 'Grupo', 'Trocar o ícone do grupo': 'Cambiar el icono del grupo', 'Livre': 'Sin grupo',
    'Fixado · os apps que não estão em nenhum grupo': 'Fijado · apps que no están en ningún grupo', 'Nome do grupo': 'Nombre del grupo', 'Ex.: Trabalho, Música, Estudos': 'Ej.: Trabajo, Música, Estudios', 'Regra': 'Regla',
    'Os apps deste grupo abrem direto, sem pausa nem lembretes. Bom para o que te faz bem.': 'Las apps de este grupo se abren directamente, sin pausas ni recordatorios. Ideal para lo que te hace bien.',
    'Lembrar a cada': 'Recordar cada', 'Uma notificação enquanto você usa os apps deste grupo.': 'Una notificación mientras usas las apps de este grupo.', 'Personalizado': 'Personalizado', 'Personalizar': 'Personalizar', 'editar': 'editar', 'Se você ignorar o lembrete': 'Si ignoras el recordatorio',
    'Só reiniciar o timer': 'Solo reiniciar el temporizador', 'O lembrete volta depois do mesmo intervalo.': 'El recordatorio vuelve después del mismo intervalo.', 'Levar para a pausa': 'Ir a la pausa', 'Você passa pela pausa antes de continuar no app.': 'Pasas por la pausa antes de continuar en la app.',
    'Tempo de pausa': 'Duración de la pausa', 'Quanto tempo você espera antes de poder abrir o app.': 'Cuánto esperas antes de abrir la app.', 'Mensagem da pausa': 'Mensaje de la pausa', 'Frases filosóficas, uma a cada pausa': 'Frases filosóficas, una por pausa', 'frases filosóficas': 'frases filosóficas', 'Trocar': 'Cambiar',
    'Timer no app': 'Temporizador en la app', 'Mostra quanto falta para o próximo lembrete enquanto você usa o app.': 'Muestra cuánto falta para el próximo recordatorio mientras usas la app.', 'Mostra quanto falta do tempo que você escolheu depois da pausa.': 'Muestra cuánto queda del tiempo elegido después de la pausa.',
    'Aplicativos': 'Aplicaciones', 'Os apps sem grupo ficam aqui. Para tirar um app do Livre, adicione-o a outro grupo.': 'Las apps sin grupo quedan aquí. Para sacar una app de Sin grupo, añádela a otro grupo.', 'Cada app fica em um grupo só. Os que você tirar daqui deixam de ser pausados.': 'Cada app pertenece a un solo grupo. Las que quites dejan de pausarse.', 'Tempo fixo': 'Tiempo fijo', 'Abre sem pausa': 'Se abre sin pausa', 'Abre por {n} min': 'Se abre por {n} min', 'Pergunta o tempo': 'Pregunta el tiempo', 'Tirar do grupo': 'Quitar del grupo', 'Pronto': 'Listo', 'Toque num app para escolher o tempo depois da pausa ou tirá-lo do grupo.': 'Toca una app para elegir el tiempo después de la pausa o quitarla del grupo.', 'Perguntar': 'Preguntar', 'Com um tempo fixo, depois da pausa o app abre direto por esse tempo, sem perguntar.': 'Con un tiempo fijo, después de la pausa la app se abre por ese tiempo sin preguntar.',
    'Todos os seus apps já estão em algum grupo.': 'Todas tus apps ya están en algún grupo.', 'Nenhum app neste grupo ainda.': 'Aún no hay apps en este grupo.', 'Adicionar apps': 'Añadir apps', 'Desfazer grupo': 'Eliminar grupo', 'Criar grupo': 'Crear grupo', 'Salvar': 'Guardar', 'Cancelar': 'Cancelar', 'Desfazer este grupo?': '¿Eliminar este grupo?',
    'PRÉVIA DA PAUSA': 'VISTA PREVIA DE LA PAUSA', 'Menos': 'Menos', 'Mais': 'Más', 'segundos': 'segundos', 'minuto': 'minuto', 'minutos': 'minutos', 'Usar': 'Usar', 'Mensagem da pausa.': 'Mensaje de la pausa.', 'Aparece na pausa, antes de abrir o app.': 'Aparece durante la pausa, antes de abrir la app.', 'Frases filosóficas': 'Frases filosóficas',
    'uma frase diferente a cada pausa': 'una frase diferente en cada pausa', 'Uma frase diferente a cada pausa. Toque em ••• para escolher o período.': 'Una frase diferente en cada pausa. Toca ••• para elegir el período.', 'Escolher o período das frases': 'Elegir el período de las frases', 'PERÍODO DAS FRASES': 'PERÍODO DE LAS FRASES', 'Todos os períodos': 'Todos los períodos',
    'Ou escreva a sua': 'O escribe la tuya', 'Ex.: Lembra do que você combinou com você?': 'Ej.: ¿Recuerdas lo que te prometiste?', 'Usar minha mensagem': 'Usar mi mensaje', 'Cada app fica em um grupo só.': 'Cada app pertenece a un solo grupo.', 'Buscar app': 'Buscar app', 'Carregando os apps do celular…': 'Cargando las apps del teléfono…', 'No Livre': 'En Sin grupo', 'Sem pausa': 'Sin pausa', 'Neste grupo': 'En este grupo', 'Confirmar': 'Confirmar',
    'Timer flutuante no app': 'Temporizador flotante en la app', 'Fica por cima do app. Arraste para mudar de lugar ou solte no X para esconder; o tempo continua na notificação.': 'Aparece sobre la app. Arrastra para moverlo o suéltalo en la X para ocultarlo; el tiempo sigue en la notificación.', 'O tempo aparece na notificação do Consi, no topo do celular.': 'El tiempo aparece en la notificación de Consi, arriba en el teléfono.', 'Estilo': 'Estilo', 'Pílula': 'Píldora', 'Faixa': 'Barra', 'Bolha': 'Burbuja',
    'Ícone do grupo': 'Icono del grupo', 'Buscar ícone': 'Buscar icono', 'Nenhum ícone com esse nome.': 'No hay iconos con ese nombre.', 'Todos': 'Todos', 'Lazer': 'Ocio', 'Música e vídeo': 'Música y vídeo', 'Leitura e escrita': 'Lectura y escritura', 'Trabalho e estudo': 'Trabajo y estudio', 'Arte': 'Arte', 'Bem-estar': 'Bienestar',
    'Seus aplicativos': 'Tus aplicaciones', 'Escolher quais grupos aparecem': 'Elegir qué grupos aparecen', 'Nenhum app': 'Ninguna app', 'Agrupe novos aplicativos': 'Agrupa nuevas aplicaciones', 'Ajustes': 'Ajustes', 'Grupos na Home': 'Grupos en Inicio', 'Escolha quais grupos aparecem em Seus aplicativos. As regras continuam valendo para os grupos escondidos.': 'Elige qué grupos aparecen en Tus aplicaciones. Las reglas siguen vigentes para los grupos ocultos.', 'Apps fora dos grupos': 'Apps fuera de los grupos',
  },
} satisfies Record<'en' | 'es', Record<string, string>>;

export function textoGrupo(idioma: Idioma, texto: string): string {
  return idioma === 'pt-BR' ? texto : (textos[idioma] as Record<string, string>)[texto] ?? texto;
}

const modos = {
  'nao-interromper': ['Do not interrupt', 'Apps open directly, without a pause.', 'No interrumpir', 'Las apps se abren directamente, sin pausa.'],
  'apenas-pausar': ['Just pause', 'A pause before opening. Then choose how long to spend in the app.', 'Solo pausar', 'Una pausa antes de abrir. Después eliges cuánto tiempo pasar en la app.'],
  'cuidar-tempo': ['Mind your time', 'Opens without a pause, but sends reminders from time to time.', 'Cuidar el tiempo', 'Se abre sin pausa, pero recibes recordatorios de vez en cuando.'],
} satisfies Record<Modo, string[]>;
export function modoGrupo(idioma: Idioma, modo: Modo, descricao = false): string {
  if (idioma === 'pt-BR') return descricao ? ({ 'nao-interromper': 'Os apps abrem liberados, sem pausa.', 'apenas-pausar': 'Uma pausa antes de abrir. Depois você escolhe quanto tempo vai passar no app.', 'cuidar-tempo': 'Abre sem pausa, mas você recebe um lembrete de tempos em tempos.' })[modo] : ({ 'nao-interromper': 'Não interromper', 'apenas-pausar': 'Apenas pausar', 'cuidar-tempo': 'Cuidar tempo' })[modo];
  return modos[modo][(idioma === 'en' ? 0 : 2) + (descricao ? 1 : 0)];
}
/** Grupos criados no onboarding têm o nome da regra: esses aparecem traduzidos. */
export const nomeGrupo = (idioma: Idioma, grupo: Grupo) =>
  grupo.id === ID_LIVRE ? textoGrupo(idioma, 'Livre') : grupo.nome === MODOS[grupo.modo].nome ? modoGrupo(idioma, grupo.modo) : grupo.nome;
const mensagens = {
  en: ['Did you really want to open this now?', 'Take a breath. What did you come here to do?', 'Is this what you need right now?', 'How about checking in with yourself first?'],
  es: ['¿De verdad querías abrir esto ahora?', 'Respira. ¿Qué viniste a hacer aquí?', '¿Es esto lo que necesitas ahora?', '¿Qué tal si primero ves cómo te sientes?'],
};
export function mensagemGrupo(idioma: Idioma, mensagem: string): string {
  const indice = MENSAGENS_PRONTAS.indexOf(mensagem);
  return idioma === 'pt-BR' || indice < 0 ? mensagem : mensagens[idioma][indice];
}
const periodos: Record<PeriodoFilosofico, [string, string, string, string]> = {
  'pre-socratica': ['Pre-Socratic philosophy', '6th–5th century BCE', 'Filosofía presocrática', 'Siglos VI–V a. C.'],
  classica: ['Classical philosophy', '5th–4th century BCE', 'Filosofía clásica', 'Siglos V–IV a. C.'],
  helenistica: ['Hellenistic philosophy', '4th century BCE–2nd century CE', 'Filosofía helenística', 'Siglo IV a. C.–II d. C.'],
  medieval: ['Medieval philosophy', '4th–14th century', 'Filosofía medieval', 'Siglos IV–XIV'],
  moderna: ['Modern philosophy', '16th–18th century', 'Filosofía moderna', 'Siglos XVI–XVIII'],
  contemporanea: ['Contemporary philosophy', '19th century onward', 'Filosofía contemporánea', 'Siglo XIX en adelante'],
  oriental: ['Ancient Eastern thought', '6th–3rd century BCE', 'Pensamiento oriental antiguo', 'Siglos VI–III a. C.'],
};
export function periodoGrupo(idioma: Idioma, id: PeriodoFilosofico | null | undefined, original: string, quando = false): string {
  if (!id) return textoGrupo(idioma, 'Todos os períodos');
  return idioma === 'pt-BR' ? original : periodos[id][(idioma === 'en' ? 0 : 2) + (quando ? 1 : 0)];
}
