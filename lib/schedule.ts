// Regras da agenda. O navegador e a API usam as mesmas funções. Os instantes são
// números em milissegundos, e os dias, textos "AAAA-MM-DD" no horário de Brasília.

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
// O Brasil não tem horário de verão desde 2019.
const BRASILIA_OFFSET = 3 * HOUR;

const SLOT_MINUTES = 30;
const BOOKING_DAYS = 21;

/** Início e fim de um atendimento já reservado. */
export type BusyInterval = [start: number, end: number];

export type Availability = { now: number; busy: BusyInterval[] };

export function toDay(instant: number) {
  return new Date(instant - BRASILIA_OFFSET).toISOString().slice(0, 10);
}

function atHour(day: string, hour: number) {
  return Date.parse(`${day}T00:00:00Z`) + BRASILIA_OFFSET + hour * HOUR;
}

/** 0 é domingo. */
export function getWeekday(day: string) {
  return new Date(`${day}T00:00:00Z`).getUTCDay();
}

function getOpeningHours(day: string) {
  const weekday = getWeekday(day);

  if (weekday === 0) return null;
  return weekday === 6 ? [9, 18] : [9, 20];
}

/** Os dias que a agenda mostra, a partir de hoje. */
export function getBookingDays(now: number) {
  return Array.from({ length: BOOKING_DAYS }, (_, index) =>
    toDay(now + index * DAY),
  );
}

export function getFreeSlots(
  day: string,
  durationMinutes: number,
  { now, busy }: Availability,
) {
  const hours = getOpeningHours(day);
  if (!hours) return [];

  const slots: number[] = [];
  const duration = durationMinutes * MINUTE;
  const closing = atHour(day, hours[1]);

  for (
    let start = atHour(day, hours[0]);
    start + duration <= closing;
    start += SLOT_MINUTES * MINUTE
  ) {
    const end = start + duration;
    const isFree = busy.every(
      ([busyStart, busyEnd]) => end <= busyStart || start >= busyEnd,
    );

    if (start > now && isFree) slots.push(start);
  }

  return slots;
}

/** Diz se a agenda oferece o horário. Quem confere se ele está livre é o banco. */
export function isOffered(start: number, durationMinutes: number, now: number) {
  const day = toDay(start);

  return (
    getBookingDays(now).includes(day) &&
    getFreeSlots(day, durationMinutes, { now, busy: [] }).includes(start)
  );
}
