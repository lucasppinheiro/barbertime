import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  appointment: {
    create: vi.fn(),
    findMany: vi.fn(),
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

import { POST } from "@/app/api/appointments/route";

describe("appointment routes", () => {
  beforeEach(() => {
    prismaMock.appointment.create.mockReset();
    prismaMock.appointment.findMany.mockReset();
  });

  it("rejects invalid booking payloads", async () => {
    const response = await POST(
      new Request("http://localhost/api/appointments", {
        body: JSON.stringify({}),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      }),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Selecione um horário válido.",
    });
  });

  it("rejects overlapping bookings", async () => {
    prismaMock.appointment.findMany.mockResolvedValue([
      {
        appointmentAt: new Date("2028-04-10T15:00:00.000Z"),
        id: "apt-1",
        service: "corte-tradicional",
        status: "pendente",
      },
    ]);

    const response = await POST(
      new Request("http://localhost/api/appointments", {
        body: JSON.stringify({
          appointmentAt: "2028-04-10T12:00",
          customerName: "João da Silva",
          customerPhone: "(11) 99999-1234",
          serviceId: "barba",
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      }),
    );

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: "Esse horário acabou de ser reservado. Escolha outro slot.",
    });
  });

  it("creates a valid booking", async () => {
    prismaMock.appointment.findMany.mockResolvedValue([]);
    prismaMock.appointment.create.mockResolvedValue({
      appointmentAt: new Date("2028-04-10T15:30:00.000Z"),
      createdAt: new Date("2028-04-01T12:00:00.000Z"),
      customerName: "João da Silva",
      customerPhone: "11999991234",
      id: "apt-2",
      notes: null,
      service: "barba",
      status: "pendente",
    });

    const response = await POST(
      new Request("http://localhost/api/appointments", {
        body: JSON.stringify({
          appointmentAt: "2028-04-10T12:30",
          customerName: "João da Silva",
          customerPhone: "(11) 99999-1234",
          serviceId: "barba",
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      }),
    );

    expect(response.status).toBe(201);
    expect(prismaMock.appointment.create).toHaveBeenCalledTimes(1);
  });
});
