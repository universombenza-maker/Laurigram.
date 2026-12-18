# Laurigram

Rede social móvel e leve, com publicações gratuitas e ilimitadas de texto e fotografias comprimidas. **Vídeos não fazem parte desta versão.**

## Stack
- Next.js App Router
- Supabase Auth + PostgreSQL
- TypeScript
- Interface mobile-first

## Configuração local
1. Copie `.env.example` para `.env.local`.
2. No Supabase, abra Project Settings → API e copie a Project URL e a publishable key.
3. Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Execute `npm install` e `npm run dev`.

Nunca coloque a secret/service-role key em variáveis `NEXT_PUBLIC_*` nem no navegador.

## Administração
A conta administrativa é reconhecida pelo email `francislisboa5@gmail.com`. A autorização real das operações administrativas deve ser sempre validada no servidor/base de dados (RLS/RPC), não apenas escondendo links na interface.

## Estado
Base inicial criada. Feed, publicação de fotos, stories, anúncios, Mercado Kwanza e ferramentas administrativas serão ligados às tabelas e funções verificadas do Supabase nas próximas etapas.
