# BarberTime

Projeto pessoal de agendamento para barbearia, construído como landing page de portfólio.

## O que o app entrega

- fluxo público simples, sem painel administrativo
- catálogo tipado de serviços com preço e duração
- datas e horários gerados a partir do expediente
- bloqueio de domingo, horário passado e conflito de agenda
- confirmação final com resumo do atendimento e próximos passos

## Stack

- Next.js 16 com App Router
- TypeScript
- Tailwind CSS 4
- Prisma com SQLite
- Zod para validação
- Vitest e Playwright para testes

## Variáveis de ambiente

Copie `.env.example` para `.env.local`:

```bash
DATABASE_URL="file:./prisma/dev.db"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

## Rodando localmente

1. Instale as dependências:

```bash
npm install
```

2. Prepare o banco local:

```bash
npm run db:push
```

3. Inicie o projeto:

```bash
npm run dev
```

Se a porta `3000` já estiver em uso:

```bash
npm run dev -- --port 3300
```

Abra `http://localhost:3000` ou a porta escolhida no navegador.

## Scripts

- `npm run dev` inicia o ambiente local
- `npm run build` gera a build de produção
- `npm run start` sobe a build pronta
- `npm run lint` executa o lint
- `npm test` roda os testes unitários e de rota
- `npm run test:e2e` roda o fluxo público de agendamento
- `npm run db:generate` gera o Prisma Client
- `npm run db:push` aplica as migrações locais via `scripts/setup-db.mjs`
- `npm run db:migrate` cria novas migrações com o Prisma
- `npm run db:studio` abre o Prisma Studio

## Testes

Checklist mínimo antes de publicar:

- `npm run lint`
- `npm test`
- `npm run build`
- `npm run test:e2e`

## Publicação

- defina `NEXT_PUBLIC_SITE_URL` com a URL final para metadata e Open Graph
- para um projeto pequeno de portfólio, SQLite é suficiente
- o foco do app é demonstrar UX e regras reais de agenda, não operação administrativa
