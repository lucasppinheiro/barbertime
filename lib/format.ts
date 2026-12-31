const timeZone = "America/Sao_Paulo";

const time = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone,
});
const longDay = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone,
});

const shortDay = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone,
});

export const formatTime = (instant: number | Date) => time.format(instant);
export const formatDay = (instant: number | Date) => longDay.format(instant);
/** As partes de um dia curto, sem ponto: "sex", "1", "jan". */
export function getDayParts(instant: number) {
  const parts = shortDay.formatToParts(instant);
  const get = (type: string) =>
    parts.find((part) => part.type === type)!.value.replace(".", "");
  return { weekday: get("weekday"), day: get("day"), month: get("month") };
}
export const formatPrice = (price: number) => `R$ ${price}`;

export function onlyDigits(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length > 11 && digits.startsWith("55")
    ? digits.slice(2)
    : digits;
}

/** DDD e número: celular com 9 dígitos ou fixo com 8. */
export function isPhoneValid(phone: string) {
  return /^[1-9]{2}(9\d{8}|[2-5]\d{7})$/.test(onlyDigits(phone));
}

export function formatPhone(phone: string) {
  const digits = onlyDigits(phone).slice(0, 11);
  if (digits.length < 3) return digits;

  const split = digits.length === 11 ? 7 : 6;
  const last = digits.slice(split);
  return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}${last && `-${last}`}`;
}
