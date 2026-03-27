import { describe, expect, it } from "vitest";
import {
  formatPhoneInput,
  getAvailableSlotsForDate,
  getScheduleViolationMessage,
  parseAppointmentInput,
} from "@/lib/appointments";
import { createAppointmentSchema } from "@/lib/appointment-schemas";

describe("appointment rules", () => {
  it("normalizes phone input and validates payload shape", () => {
    const parsed = createAppointmentSchema.parse({
      appointmentAt: "2028-04-10T10:00",
      customerName: "João da Silva",
      customerPhone: "(11) 99999-1234",
      notes: "teste",
      serviceId: "corte-tradicional",
    });

    expect(parsed.customerPhone).toBe("11999991234");
    expect(formatPhoneInput("11999991234")).toBe("(11) 99999-1234");
  });

  it("blocks sunday and out-of-hours appointments", () => {
    const sunday = parseAppointmentInput("2028-04-09T10:00");
    const tooLate = parseAppointmentInput("2028-04-10T19:45");

    expect(sunday).not.toBeNull();
    expect(tooLate).not.toBeNull();
    expect(getScheduleViolationMessage(sunday!.date, 30)).toBe(
      "A barbearia não atende aos domingos.",
    );
    expect(getScheduleViolationMessage(tooLate!.date, 30)).toBe(
      "Escolha um horário dentro do expediente (09:00 às 20:00).",
    );
  });

  it("removes conflicting slots from the day availability", () => {
    const slots = getAvailableSlotsForDate({
      appointments: [
        {
          appointmentAt: new Date("2028-04-10T15:00:00.000Z"),
          id: "apt-1",
          service: "corte-tradicional",
          status: "pendente",
        },
      ],
      dateKey: "2028-04-10",
      now: new Date("2028-04-01T12:00:00.000Z"),
      serviceId: "barba",
    });

    expect(slots.some((slot) => slot.value === "2028-04-10T12:00")).toBe(false);
    expect(slots.some((slot) => slot.value === "2028-04-10T12:30")).toBe(true);
  });
});
