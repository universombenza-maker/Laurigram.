-- Publicações do Laurigram são gratuitas e ilimitadas.
-- Remover o limite inicial de 10 publicações por conta.
drop trigger if exists laurigram_posts_free_limit on public.laurigram_posts;
drop function if exists public.laurigram_enforce_free_post_limit();
