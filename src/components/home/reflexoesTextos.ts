import { emocaoPorId } from '@/data/emocoes';
import { nomeDaEmocaoNoIdioma } from '@/data/nomesEmocoesTextos';
import { OPCOES_PERGUNTA, type Reflexao } from '@/data/reflexoes';
import type { Idioma } from '@/i18n';

const opcoes = {
  en: ['Tiredness', 'Boredom', 'Anxiety', 'Habit', 'Loneliness', 'Something else'],
  es: ['Cansancio', 'Aburrimiento', 'Ansiedad', 'Costumbre', 'Soledad', 'Otra cosa'],
};

function nomeEmocao(id: string, idioma: Idioma) {
  const emocao = emocaoPorId(id);
  return emocao ? nomeDaEmocaoNoIdioma(emocao, idioma) : id;
}

export function opcaoReflexao(texto: string, idioma: Idioma): string {
  const indice = OPCOES_PERGUNTA.indexOf(texto);
  return idioma === 'pt-BR' || indice < 0 ? texto : opcoes[idioma][indice] ?? texto;
}

export function traduzirReflexao(r: Reflexao, idioma: Idioma): Reflexao {
  if (idioma === 'pt-BR') return r;
  const en = idioma === 'en';
  const rotulos: Record<Reflexao['id'], string> = {
    'nao-abrir': en ? 'See my pauses' : 'Ver mis pausas',
    'dia-semana': en ? 'See those days' : 'Ver esos días',
    periodo: en ? 'Explore this connection' : 'Explorar esta relación',
    'emocao-desfecho': en ? 'Explore this connection' : 'Explorar esta relación',
    'emocoes-semana': en ? 'Explore these emotions' : 'Explorar estas emociones',
    noites: en ? 'Explore these emotions' : 'Explorar estas emociones',
    citacao: en ? 'Reread this moment' : 'Releer este momento',
    sequencia: en ? 'See this day in the Journal' : 'Ver este día en el Diario',
    pergunta: r.tipo === 'pergunta' && r.escolhidas.length
      ? (en ? 'Write more about this' : 'Escribir más sobre esto')
      : (en ? 'Write my answer' : 'Escribir mi respuesta'),
    resposta: en ? 'Write about this' : 'Escribir sobre esto',
  };
  const pergunta = en ? 'What comes before reaching for your phone?' : '¿Qué viene antes de tomar el celular?';
  const acao = { ...r.acao, rotulo: rotulos[r.id], destino: r.acao.destino.tipo === 'escrever' ? { ...r.acao.destino, pergunta } : r.acao.destino };

  switch (r.id) {
    case 'pergunta':
      return { ...r, acao, titulo: pergunta, pergunta, explicacao: en ? 'We are still getting to know your days. Only you know why, and your answer helps Consi understand your pauses.' : 'Todavía estamos conociendo tus días. Solo tú sabes el motivo, y tu respuesta ayuda a Consi a entender tus pausas.' };
    case 'citacao': {
      const { dias, agradavel, pausa, em } = r.dados;
      const quantidade = dias >= 14 ? Math.floor(dias / 7) : dias;
      const unidade = dias >= 14 ? (en ? 'weeks' : 'semanas') : (en ? 'days' : 'días');
      const tempo = en ? `${quantidade} ${unidade} ago` : `Hace ${quantidade} ${unidade}`;
      return { ...r, acao, titulo: agradavel ? (en ? 'You already know what makes you feel good.' : 'Ya sabes qué te hace bien.') : (en ? 'Remember what you wrote?' : '¿Recuerdas lo que escribiste?'), explicacao: en ? `${tempo} you wrote this${pausa ? ' after a pause' : ''}. Does it still resonate?` : `${tempo} escribiste esto${pausa ? ' después de una pausa' : ''}. ¿Todavía tiene sentido para ti?`, quando: `${nomeEmocao(r.emocao, idioma)} · ${new Intl.DateTimeFormat(idioma, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(em))}` };
    }
    case 'emocoes-semana': {
      const partes = r.partes.map((p) => ({ ...p, nome: nomeEmocao(p.id, idioma) }));
      const primeira = partes[0];
      return { ...r, acao, partes, titulo: en ? `Your week had more ${primeira.nome}.` : `Tu semana tuvo más ${primeira.nome}.`, explicacao: en ? `${primeira.pct}% of your check-ins in the last 7 days were ${primeira.nome}.` : `El ${primeira.pct}% de tus check-ins de los últimos 7 días fueron de ${primeira.nome}.`, legendaTopo: `CHECK-INS · 7 ${en ? 'DAYS' : 'DÍAS'} · ${r.dados.total}` };
    }
    case 'noites': {
      const partes = r.partes.map((p) => ({ ...p, nome: nomeEmocao(p.id, idioma) }));
      const nomes = r.dados.emocoes.map((id) => nomeEmocao(id, idioma)).join(en ? ' or ' : ' o ');
      return { ...r, acao, partes, titulo: en ? 'Your nights have been more tense.' : 'Tus noches han sido más tensas.', explicacao: en ? `${r.dados.percentual}% of check-ins after 10 p.m. this month were ${nomes}.` : `El ${r.dados.percentual}% de los check-ins después de las 22 h este mes fueron de ${nomes}.`, legendaTopo: en ? `CHECK-INS AFTER 10 P.M. · ${r.dados.total} THIS MONTH` : `CHECK-INS DESPUÉS DE LAS 22 H · ${r.dados.total} ESTE MES` };
    }
    case 'dia-semana': {
      const { dia, total, media, dobro } = r.dados;
      const dias = en ? ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'] : ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
      const letras = en ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
      return { ...r, acao, titulo: en ? `Your ${dias[dia]} call for more pauses.` : `Tus ${dias[dia]} piden más pausas.`, explicacao: en ? `In recent weeks, ${dias[dia]} had the most pauses: ${total} in total, ${dobro ? 'almost twice' : 'above'} the average for other days.` : `En las últimas semanas, los ${dias[dia]} tuvieron más pausas: ${total} en total, ${dobro ? 'casi el doble' : 'por encima'} del promedio de los otros días.`, legendaTopo: en ? 'PAUSES · LAST 4 WEEKS' : 'PAUSAS · ÚLTIMAS 4 SEMANAS', barras: r.barras.map((b, i) => ({ ...b, rotulo: letras[i] })), rodape: `${en ? 'Average for other days' : 'Promedio de los otros días'}: ${media.toFixed(1).replace('.', ',')}` };
    }
    case 'nao-abrir': {
      const { total, anterior, diff, subiu, maioria } = r.dados;
      const titulo = subiu ? (en ? 'You have been pausing more before opening.' : 'Has hecho más pausas antes de abrir.') : maioria ? (en ? 'Many pauses end without opening the app.' : 'Muchas pausas terminan sin abrir la app.') : (en ? 'Some pauses already end without opening the app.' : 'Algunas pausas ya terminan sin abrir la app.');
      return { ...r, acao, titulo, explicacao: en ? `This week, you chose not to open the app in ${r.numero} of ${total} pauses.${anterior !== undefined ? ` Last week it was ${anterior}.` : ''}` : `Esta semana elegiste no abrir la app en ${r.numero} de ${total} pausas.${anterior !== undefined ? ` La semana pasada fueron ${anterior}.` : ''}`, complemento: en ? `of ${total} pauses` : `de ${total} pausas`, legenda: en ? 'ended without opening the app.' : 'terminaron sin abrir la app.', etiqueta: r.etiqueta ? { ...r.etiqueta, rotulo: `${diff > 0 ? '+' : ''}${diff} ${en ? 'compared with last week' : 'respecto a la semana pasada'}` } : undefined };
    }
    case 'periodo': {
      const textos = { Madrugada: en ? ['in the early morning', 'Early morning, from midnight to 5 a.m.'] : ['de madrugada', 'Madrugada, de 0 a 5 h'], Manhã: en ? ['in the morning', 'Morning, from 5 a.m. to noon'] : ['por la mañana', 'Mañana, de 5 a 12 h'], Tarde: en ? ['in the afternoon', 'Afternoon, from noon to 6 p.m.'] : ['por la tarde', 'Tarde, de 12 a 18 h'], Noite: en ? ['at night', 'Evening, from 6 p.m. to midnight'] : ['por la noche', 'Noche, de 18 h a medianoche'] };
      const [quando, faixa] = textos[r.dados.periodo];
      return { ...r, acao, titulo: en ? `You reach for your phone more ${quando}.` : `Tomas más el celular ${quando}.`, explicacao: en ? `In the last two weeks, ${r.numero} of your pauses were ${quando}. It may help to look at what usually happens then.` : `En las últimas dos semanas, el ${r.numero} de tus pausas fueron ${quando}. Vale la pena observar qué suele pasar a esa hora.`, complemento: en ? 'of pauses' : 'de las pausas', legenda: `${faixa}.` };
    }
    case 'emocao-desfecho': {
      const { emocao, abriu, total } = r.dados;
      const nome = nomeEmocao(emocao, idioma);
      return { ...r, acao, titulo: en ? `With ${nome}, ${abriu ? 'pauses usually end in the app' : 'you usually do not open the app'}.` : `Con ${nome}, ${abriu ? 'la pausa suele terminar en la app' : 'sueles no abrir la app'}.`, explicacao: en ? `When you checked in with ${nome}, most pauses ended ${abriu ? 'in the app' : 'without opening the app'}.` : `En las pausas con un check-in de ${nome}, la mayoría terminó ${abriu ? 'en la app' : 'sin abrir la app'}.`, complemento: en ? `out of ${total} times` : `de ${total} veces`, legenda: en ? `with ${nome}, you ${abriu ? 'opened' : 'did not open'} the app.` : `con ${nome}, ${abriu ? 'abriste' : 'no abriste'} la app.` };
    }
    case 'resposta': {
      const { motivos, tedio } = r.dados;
      const nomes = motivos.map((motivo) => OPCOES_PERGUNTA.includes(motivo) ? opcaoReflexao(motivo, idioma).toLowerCase() : motivo);
      return { ...r, acao, titulo: en ? `You said ${nomes.join(', ')} comes before your phone.` : `Dijiste que ${nomes.join(', ')} aparece antes de tomar el celular.`, explicacao: tedio ? (en ? `Boredom appeared in ${r.numero} check-ins this month. Writing about one can help you see the pattern.` : `El aburrimiento apareció en ${r.numero} check-ins este mes. Escribir sobre uno ayuda a ver el patrón.`) : (en ? 'Writing about a day when this happened can help you see the pattern.' : 'Escribir sobre un día en que esto ocurrió ayuda a ver el patrón.'), complemento: tedio ? (en ? 'boredom check-ins' : 'check-ins de aburrimiento') : (en ? 'reasons chosen' : 'motivos elegidos'), legenda: tedio ? (en ? 'in the last 30 days.' : 'en los últimos 30 días.') : motivos.map((o) => opcaoReflexao(o, idioma)).join(' · ') };
    }
    case 'sequencia': {
      const titulos = { abriu: en ? 'Opened the app' : 'Abrió la app', naoAbriu: en ? 'Not opening it this time' : 'Esta vez no la abro', hobby: en ? 'Switched to a hobby' : 'Cambió a un hobby', diario: en ? 'Went to write' : 'Fue a escribir' };
      const detalhes = { abriu: en ? 'Continued after the pause' : 'Continuó después de la pausa', naoAbriu: en ? 'You chose to close it' : 'Elegiste cerrarla', hobby: en ? 'Went to explore an activity' : 'Fue a explorar una actividad', diario: en ? 'Opened the Journal instead of the app' : 'Abrió el Diario en lugar de la app' };
      const passos = r.passos.map((p) => {
        const titulo = p.chaveTitulo === 'checkin' ? `Check-in: ${nomeEmocao(p.emocao ?? '', idioma)}` : titulos[p.chaveTitulo];
        let detalhe: string;
        if (p.chaveDetalhe === 'pausa') detalhe = p.app ? `${en ? 'During the pause for' : 'Durante la pausa de'} ${p.app}` : (en ? 'During the pause' : 'Durante la pausa');
        else if (p.chaveDetalhe === 'antes') detalhe = p.app ? `${en ? 'Pause before' : 'Pausa antes de'} ${p.app}` : detalhes.naoAbriu;
        else if (p.chaveDetalhe === 'depois') detalhe = en ? 'Right after the choice' : 'Justo después de la elección';
        else detalhe = p.chaveTitulo === 'checkin' ? p.detalhe : detalhes[p.chaveTitulo];
        return { ...p, titulo, detalhe };
      });
      const quando = r.dados.dias === 0 ? (en ? 'Today' : 'Hoy') : r.dados.dias === 1 ? (en ? 'Yesterday' : 'Ayer') : new Intl.DateTimeFormat(idioma, { weekday: 'long' }).format(new Date(r.dados.em));
      return { ...r, acao, passos, titulo: en ? 'A pause can change the course of your day.' : 'Una pausa cambia el rumbo de tu día.', explicacao: en ? `${quando}, a pause ended away from the app. Here is how:` : `${quando}, una pausa terminó lejos de la app. Así fue:` };
    }
  }
}
