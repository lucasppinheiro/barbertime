# BarberTime

Agenda online de uma barbearia fictícia. O cliente escolhe o serviço e o horário, informa nome e telefone e recebe um link para consultar ou cancelar a reserva. Não há cadastro.

**[Acessar a demonstração](https://barbertime-three.vercel.app)**. Use dados fictícios: nenhum atendimento acontece.

![Primeira etapa da reserva, com os serviços agrupados, a duração e o preço de cada um](docs/agenda.png)

**Tecnologias:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Prisma 7, PostgreSQL 18, Zod, Vitest e Playwright. A demonstração usa Vercel e Neon, ambos em São Paulo.

## Duas pessoas, um horário

A primeira versão consultava os horários ocupados e, se o escolhido estivesse livre, gravava a reserva. Entre a consulta e a gravação, outra pessoa podia fazer o mesmo, e as duas ficavam com o horário.

Agora quem decide é o PostgreSQL, no momento de gravar:

- **Uma [restrição de exclusão](prisma/migrations)** impede que dois atendimentos ativos ocupem o mesmo intervalo. Ela considera a duração: uma reserva de 50 minutos às 10h bloqueia as 10h30.
- **As gravações entram em fila** com um *advisory lock*. Só com a restrição, reservas simultâneas às vezes esperavam umas pelas outras, e o banco derrubava uma delas por *deadlock*.
- **Quem perde o horário** é avisado, vê a lista atualizada e não precisa digitar os dados de novo.

O [teste](tests/api.test.ts) envia dez reservas simultâneas do mesmo horário e exige que só uma passe. Em um teste de carga local, com cem reservas simultâneas, uma foi aceita, e as outras 99 receberam o aviso.

## Decisões

- **A página inicial não consulta o banco.** Ela é servida pronta, e os horários chegam enquanto a pessoa escolhe o serviço. Se o banco cair, a página abre e oferece carregar de novo.
- **Repetir o envio não duplica a reserva.** O navegador cria o id. Se a conexão cair depois da gravação, a nova tentativa encontra a mesma reserva.
- **O link é a chave da reserva.** O id é um UUID aleatório, e a consulta pública da agenda devolve só os intervalos ocupados, sem nome, telefone ou id.
- **Há um limite de cinco reservas por hora por conexão.** O banco guarda um HMAC do IP, e não o IP.
- **Os dados têm prazo.** Reservas com mais de um dia desde o atendimento são apagadas quando chega uma nova.
- **A política de segurança (CSP) aceita scripts embutidos.** Proibi-los exigiria gerar a página a cada visita. Preferi a página pronta, porque o React escapa tudo o que o cliente digita.

## No celular

![Etapas da reserva no celular: serviço, dia e horário, dados e confirmação](docs/celular.png)

A reserva tem três etapas: serviço, horário e dados. O botão de voltar do celular retorna uma etapa, sem sair do site e sem apagar o que já foi digitado. Os testes de navegador rodam em tela de computador e de celular, e também cobrem uso só pelo teclado, resposta perdida e toque antes de o JavaScript carregar.

## Medições

Feitas no site publicado, a partir de uma conexão residencial no Brasil:

| O que foi medido | Resultado |
| --- | --- |
| Abrir a página, 40 pedidos em sequência | 33 ms na mediana e 184 ms no percentil 95 |
| Consultar os horários, 40 pedidos em sequência | 48 ms na mediana e 82 ms no percentil 95 |
| 20 reservas simultâneas do mesmo horário | 1 aceita e 19 avisadas |
| Lighthouse para celular | 100 em acessibilidade, boas práticas e SEO |

## Como rodar

É preciso ter Node.js 24 e Docker.

```bash
cp .env.example .env
npm install
docker compose up -d --wait
npm run db:migrate
npm run dev
```

Abra `http://localhost:3000`.

```bash
npm test                          # regras da agenda e API, com PostgreSQL real
npx playwright install chromium   # só na primeira vez
npm run test:e2e                  # reserva pelo navegador
```

## Limitações

- Há um só profissional. Com mais de um, a restrição e a fila passariam a considerar cada um.
- Não há painel para a barbearia nem lembrete por mensagem.
- O telefone não é verificado. O limite por conexão dificulta o abuso, mas não o impede.
