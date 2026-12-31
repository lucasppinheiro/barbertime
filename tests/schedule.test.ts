import { describe, expect, it } from "vitest";
import { formatPhone, formatTime, isPhoneValid } from "@/lib/format";
import {
  type BusyInterval,
  getBookingDays,
  getFreeSlots,
  isOffered,
} from "@/lib/schedule";

const at = (time: string) => Date.parse(`${time}:00-03:00`);
// Segunda-feira, 3 de abril de 2028, às 8h.
const now = at("2028-04-03T08:00");

function slots(day: string, minutes: number, busy: BusyInterval[] = []) {
  return getFreeSlots(day, minutes, { busy, now }).map(formatTime);
}

describe("horários livres", () => {
  it("respeita o expediente de cada dia", () => {
    const monday = slots("2028-04-10", 30);
    const saturday = slots("2028-04-08", 30);

    expect([monday[0], monday.at(-1)]).toEqual(["09:00", "19:30"]);
    expect([saturday[0], saturday.at(-1)]).toEqual(["09:00", "17:30"]);
    expect(slots("2028-04-09", 30)).toEqual([]);
  });

  it("só oferece o horário se o serviço terminar antes de fechar", () => {
    expect(slots("2028-04-10", 50).at(-1)).toBe("19:00");
  });

  it("retira os horários que invadem uma reserva", () => {
    const busy: BusyInterval[] = [
      [at("2028-04-10T12:00"), at("2028-04-10T12:50")],
    ];
    const free = slots("2028-04-10", 40, busy);

    expect(free).not.toContain("11:30");
    expect(free).not.toContain("12:30");
    expect(free).toContain("11:00");
    expect(free).toContain("13:00");
  });

  it("não oferece horário que já passou", () => {
    const afternoon = at("2028-04-03T14:00");

    expect(
      formatTime(
        getFreeSlots("2028-04-03", 30, { busy: [], now: afternoon })[0],
      ),
    ).toBe("14:30");
  });

  it("usa o dia de Brasília perto da meia-noite", () => {
    expect(getBookingDays(at("2028-04-03T23:30"))[0]).toBe("2028-04-03");
  });

  it("recusa minuto quebrado e data além de três semanas", () => {
    expect(isOffered(at("2028-04-10T10:00"), 30, now)).toBe(true);
    expect(isOffered(at("2028-04-10T10:07"), 30, now)).toBe(false);
    expect(isOffered(at("2028-04-24T10:00"), 30, now)).toBe(false);
  });
});

describe("telefone", () => {
  it("aceita celular e fixo com DDD", () => {
    expect(isPhoneValid("(43) 99999-1234")).toBe(true);
    expect(isPhoneValid("+55 43 3523-1234")).toBe(true);
    expect(isPhoneValid("99999-1234")).toBe(false);
    expect(isPhoneValid("00000000000")).toBe(false);
  });

  it("formata enquanto a pessoa digita e apaga", () => {
    expect(formatPhone("43")).toBe("43");
    expect(formatPhone("439")).toBe("(43) 9");
    expect(formatPhone("4335231234")).toBe("(43) 3523-1234");
    expect(formatPhone("43999991234")).toBe("(43) 99999-1234");
  });
});
