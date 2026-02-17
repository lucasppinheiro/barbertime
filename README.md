# BarberBook | Projeto de Portfólio

Aplicação de agendamento de barbearia feita para portfólio, com fluxo real de cadastro de horários.

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Prisma + SQLite (persistência local)

## Rodando localmente

1. Instale dependências (caso necessário):

```bash
npm install
```

2. Gere o cliente Prisma:

```bash
npm run db:generate
```

3. Rode as migrações:

```bash
npm run db:migrate -- --name setup
```

4. Inicie o servidor:

```bash
npm run dev
```

Abra http://localhost:3000 para o site de agendamento e http://localhost:3000/dashboard para o painel.

## Funcionalidades

- Formulário de agendamento com nome, telefone, serviço e data/hora
- API em `/api/appointments` para criar e listar agendamentos
- Dashboard com próximos horários cadastrados
- Projeto pronto para evoluir com autenticação e controle de status

## Scripts úteis

- `npm run dev` inicia o ambiente de desenvolvimento
- `npm run build` gera build de produção
- `npm run start` sobe a build de produção
- `npm run lint` executa lint
- `npm run db:generate` gera cliente Prisma
- `npm run db:migrate` cria/aplica migrações
- `npm run db:studio` abre Prisma Studio
