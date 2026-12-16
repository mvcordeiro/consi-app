-- Encerra a coleta também para versões antigas, preservando o histórico.
drop policy if exists eventos_insert on public.eventos;
revoke insert on public.eventos from anon, authenticated;
