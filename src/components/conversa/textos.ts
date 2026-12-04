import type { Idioma } from '@/i18n';

export const TEXTOS_CONVERSA: Record<Idioma, {
  recolher: string; resposta: string; respostas: string; dica: string; reagir: string; responder: string; abrirImagem: string; fecharReacoes: string; agora: string;
  reacoes: Record<'curti' | 'amei' | 'haha' | 'uau' | 'emocionei' | 'parabens', string>;
}> = {
  'pt-BR': { recolher: 'Recolher respostas', resposta: 'resposta', respostas: 'respostas', dica: 'Segure para reagir, arraste para a esquerda para responder', reagir: 'Reagir', responder: 'Responder', abrirImagem: 'Abrir imagem', fecharReacoes: 'Fechar reações', agora: 'agora', reacoes: { curti: 'Curti', amei: 'Amei', haha: 'Haha', uau: 'Uau', emocionei: 'Emocionei', parabens: 'Parabéns' } },
  en: { recolher: 'Collapse replies', resposta: 'reply', respostas: 'replies', dica: 'Hold to react, swipe left to reply', reagir: 'React', responder: 'Reply', abrirImagem: 'Open image', fecharReacoes: 'Close reactions', agora: 'now', reacoes: { curti: 'Like', amei: 'Love', haha: 'Haha', uau: 'Wow', emocionei: 'Moved', parabens: 'Congratulations' } },
  es: { recolher: 'Contraer respuestas', resposta: 'respuesta', respostas: 'respuestas', dica: 'Mantén pulsado para reaccionar, desliza a la izquierda para responder', reagir: 'Reaccionar', responder: 'Responder', abrirImagem: 'Abrir imagen', fecharReacoes: 'Cerrar reacciones', agora: 'ahora', reacoes: { curti: 'Me gusta', amei: 'Me encanta', haha: 'Jaja', uau: 'Guau', emocionei: 'Me emocioné', parabens: 'Felicidades' } },
};
