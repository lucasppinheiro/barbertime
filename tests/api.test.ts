import { randomUUID } from "node:crypto";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE } from "@/app/api/appointments/[id]/route";
import { POST } from "@/app/api/appointments/route";
import { GET } from "@/app/api/availability/route";
import { prisma } from "@/lib/prisma";

const at = (time: string) =>
  new Date(`2028-04-10T${time}:00-03:00`).toISOString();

let nextIp = 0;

function book(
  time: string,
  overrides: Record<string, unknown> = {},
  ip = `10.0.0.${nextIp++}`,
) {
  return POST(
    new Request("http://localhost/api/appointments", {
      body: JSON.stringify({
        id: randomUUID(),
        serviceId: "corte-tradicional",
        start: at(time),
        customerName: "João da Silva",
        customerPhone: "(11) 99999-1234",
        ...overrides,
      }),
      headers: { "X-Forwarded-For": ip },
      method: "POST",
    }),
  );
}

function cancel(id: string) {
  return DELETE(new Request("http://localhost"), {
    params: Promise.resolve({ id }),
  });
}

// Abre as conexões antes. Com o pool frio, os pedidos entram em fila e o teste
// de reservas simultâneas passaria mesmo sem a trava no banco.
function warmUpPool() {
  return Promise.all(
    Array.from(
      { length: 10 },
      () => prisma.$queryRaw`SELECT pg_sleep(0.1)::text`,
    ),
  );
}

const sorted = (responses: Response[]) =>
  responses.map((response) => response.status).sort();

beforeEach(async () => {
  vi.useFakeTimers({
    now: new Date("2028-04-03T08:00:00-03:00"),
    toFake: ["Date"],
  });
  await prisma.appointment.deleteMany();
});

afterAll(() => prisma.$disconnect());

describe("reservar", () => {
  it("grava o término pela duração do serviço e devolve só o id", async () => {
    const id = randomUUID();
    const response = await book("12:00", { id, serviceId: "corte-barba" });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id });
    expect(
      await prisma.appointment.findUniqueOrThrow({ where: { id } }),
    ).toMatchObject({
      customerPhone: "11999991234",
      endsAt: new Date(at("12:50")),
    });
  });

  it.each([
    ["serviço inexistente", { serviceId: "x" }],
    ["nome gigante", { customerName: "a".repeat(81) }],
    ["telefone sem DDD", { customerPhone: "99999-1234" }],
    ["id previsível", { id: "1" }],
  ])("recusa %s", async (_case, overrides) => {
    expect((await book("12:00", overrides)).status).toBe(400);
  });

  it("recusa corpo que não é JSON", async () => {
    const response = await POST(
      new Request("http://localhost", { body: "{", method: "POST" }),
    );

    expect(response.status).toBe(400);
  });

  it("recusa horário que a agenda não oferece", async () => {
    expect((await book("10:07")).status).toBe(409);
    expect((await book("23:00")).status).toBe(409);
    expect(
      (await book("12:00", { start: "2031-04-10T13:00:00.000Z" })).status,
    ).toBe(409);
  });

  it("recusa horário que invade outra reserva", async () => {
    await book("12:00", { serviceId: "corte-barba" });

    expect((await book("12:30")).status).toBe(409);
    expect((await book("13:00")).status).toBe(201);
  });

  it("aceita só uma entre dez reservas simultâneas", async () => {
    await warmUpPool();
    const responses = await Promise.all(
      Array.from({ length: 10 }, () => book("12:00")),
    );

    expect(sorted(responses)).toEqual([201, ...Array(9).fill(409)]);
    expect(await prisma.appointment.count()).toBe(1);
  });

  it("não duplica quando o mesmo envio chega de novo", async () => {
    const id = randomUUID();
    await warmUpPool();
    const responses = await Promise.all([
      book("12:00", { id }),
      book("12:00", { id }),
    ]);

    expect(sorted(responses)).toEqual([201, 201]);
    expect(await prisma.appointment.count()).toBe(1);
  });

  it("limita a cinco reservas por hora por conexão, mesmo em rajada", async () => {
    await warmUpPool();
    const times = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"];
    const responses = await Promise.all(
      times.map((time) => book(time, {}, "10.9.9.9")),
    );

    expect(sorted(responses)).toEqual([201, 201, 201, 201, 201, 429, 429]);
    vi.setSystemTime(new Date("2028-04-03T09:01:00-03:00"));
    expect((await book("16:00", {}, "10.9.9.9")).status).toBe(201);
  });

  it("apaga os dados de quem já foi atendido", async () => {
    await book("12:00");
    vi.setSystemTime(new Date("2028-04-12T08:00:00-03:00"));
    await book("12:00", { start: "2028-04-13T15:00:00.000Z" });

    expect(await prisma.appointment.count()).toBe(1);
  });
});

describe("consultar a agenda", () => {
  it("mostra só os intervalos ocupados, sem dados de quem reservou", async () => {
    await book("12:00");
    const body = await (await GET()).json();

    expect(body).toEqual({
      now: Date.now(),
      busy: [[Date.parse(at("12:00")), Date.parse(at("12:30"))]],
    });
  });
});

describe("cancelar", () => {
  it("libera o horário e aceita o pedido repetido", async () => {
    const id = randomUUID();
    await book("12:00", { id });

    expect((await cancel(id)).status).toBe(204);
    expect((await cancel(id)).status).toBe(204);
    expect((await book("12:00")).status).toBe(201);
  });

  it("recusa reserva inexistente ou que já começou", async () => {
    const id = randomUUID();
    await book("12:00", { id });
    vi.setSystemTime(new Date("2028-04-10T12:05:00-03:00"));

    expect((await cancel(id)).status).toBe(409);
    expect((await cancel(randomUUID())).status).toBe(404);
  });
});
