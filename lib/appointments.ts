import {
  getServiceById,
  getServiceByStoredValue,
  type AppointmentService,
} from "@/lib/services";

export const APPOINTMENT_STATUSES = [
  "pendente",
  "confirmado",
  "concluido",
  "cancelado",
] as const;

export type AppointmentRecordLike = {
  appointmentAt: Date | string;
  id: string;
  service: string;
  status?: string | null;
};

export type AppointmentSlot = {
  value: string;
  label: string;
};

export type AppointmentDateOption = {
  value: string;
  label: string;
  slotCount: number;
};

type BusinessDateParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

type DaySchedule = {
  label: string;
  startHour: number;
  endHour: number;
};

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const BUSINESS_TIMEZONE_OFFSET_MINUTES = -180;
const DEFAULT_DURATION_MINUTES = 30;
const slotLabelFormatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});
const dateLabelFormatter = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  timeZone: "America/Sao_Paulo",
});
const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export const SLOT_INTERVAL_MINUTES = 15;
export const BOOKING_WINDOW_DAYS = 21;
export const BUSINESS_TIMEZONE = "America/Sao_Paulo";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function toBusinessClock(date: Date) {
  return new Date(date.getTime() + BUSINESS_TIMEZONE_OFFSET_MINUTES * MINUTE_MS);
}

export function getBusinessDateParts(date: Date): BusinessDateParts {
  const businessClock = toBusinessClock(date);

  return {
    year: businessClock.getUTCFullYear(),
    month: businessClock.getUTCMonth() + 1,
    day: businessClock.getUTCDate(),
    hour: businessClock.getUTCHours(),
    minute: businessClock.getUTCMinutes(),
  };
}

function createBusinessDate(parts: BusinessDateParts) {
  return new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) -
      BUSINESS_TIMEZONE_OFFSET_MINUTES * MINUTE_MS,
  );
}

function parseDateKey(dateKey: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);

  if (!match) {
    return null;
  }

  const parts = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: 12,
    minute: 0,
  };

  const date = createBusinessDate(parts);

  if (formatDateKey(date) !== dateKey) {
    return null;
  }

  return parts;
}

export function parseAppointmentInput(input: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(input);

  if (!match) {
    return null;
  }

  const parts = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
  };

  const date = createBusinessDate(parts);

  if (formatAppointmentInput(date) !== input) {
    return null;
  }

  return {
    date,
    parts,
  };
}

export function formatDateKey(date: Date) {
  const parts = getBusinessDateParts(date);

  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function formatAppointmentInput(date: Date) {
  const parts = getBusinessDateParts(date);

  return `${formatDateKey(date)}T${pad(parts.hour)}:${pad(parts.minute)}`;
}

export function formatAppointmentDate(date: Date | string) {
  return dateTimeFormatter.format(toDate(date));
}

export function formatDateOptionLabel(dateKey: string) {
  const parts = parseDateKey(dateKey);

  if (!parts) {
    return dateKey;
  }

  return dateLabelFormatter
    .format(createBusinessDate(parts))
    .replace(".", "")
    .replace(/^\w/, (value) => value.toUpperCase());
}

export function formatTimeLabel(date: Date | string) {
  return slotLabelFormatter.format(toDate(date));
}

export function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("55") && digits.length > 11) {
    return digits.slice(2);
  }

  return digits;
}

export function isPhoneValid(phone: string) {
  const digits = normalizePhone(phone);
  return digits.length === 10 || digits.length === 11;
}

export function formatPhoneInput(phone: string) {
  const digits = normalizePhone(phone).slice(0, 11);

  if (!digits) {
    return "";
  }

  if (digits.length <= 2) {
    return `(${digits}`;
  }

  if (digits.length <= 7) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }

  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatPhoneDisplay(phone: string) {
  const digits = normalizePhone(phone);

  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }

  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  return phone;
}

export function getServiceDetails(serviceValue: string): AppointmentService {
  return (
    getServiceByStoredValue(serviceValue) ?? {
      id: serviceValue,
      name: serviceValue,
      priceLabel: "Sob consulta",
      durationMinutes: DEFAULT_DURATION_MINUTES,
      description: "Serviço personalizado.",
    }
  );
}

export function getScheduleForDate(date: Date | string): DaySchedule | null {
  const dateValue =
    typeof date === "string"
      ? parseDateKey(date)
      : getBusinessDateParts(toDate(date));

  if (!dateValue) {
    return null;
  }

  const referenceDate = createBusinessDate({
    ...dateValue,
    hour: 12,
    minute: 0,
  });
  const dayOfWeek = referenceDate.getUTCDay();

  if (dayOfWeek === 0) {
    return null;
  }

  if (dayOfWeek === 6) {
    return {
      label: "09:00 às 18:00",
      startHour: 9,
      endHour: 18,
    };
  }

  return {
    label: "09:00 às 20:00",
    startHour: 9,
    endHour: 20,
  };
}

export function getScheduleViolationMessage(
  appointmentAt: Date,
  durationMinutes: number,
  now = new Date(),
) {
  if (appointmentAt.getTime() <= now.getTime()) {
    return "Escolha um horário futuro.";
  }

  const schedule = getScheduleForDate(appointmentAt);

  if (!schedule) {
    return "A barbearia não atende aos domingos.";
  }

  const parts = getBusinessDateParts(appointmentAt);
  const startMinutes = parts.hour * 60 + parts.minute;
  const endMinutes = startMinutes + durationMinutes;
  const openMinutes = schedule.startHour * 60;
  const closeMinutes = schedule.endHour * 60;

  if (startMinutes < openMinutes || endMinutes > closeMinutes) {
    return `Escolha um horário dentro do expediente (${schedule.label}).`;
  }

  return null;
}

function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * MINUTE_MS);
}

function toDate(date: Date | string) {
  return date instanceof Date ? date : new Date(date);
}

function isOverlapping(
  candidateStart: Date,
  candidateDurationMinutes: number,
  appointment: AppointmentRecordLike,
) {
  const currentStart = toDate(appointment.appointmentAt);
  const currentEnd = addMinutes(
    currentStart,
    getServiceDetails(appointment.service).durationMinutes,
  );
  const candidateEnd = addMinutes(candidateStart, candidateDurationMinutes);

  return candidateStart < currentEnd && candidateEnd > currentStart;
}

export function isSlotAvailable(
  appointmentAt: Date,
  serviceId: string,
  appointments: AppointmentRecordLike[],
) {
  const service = getServiceById(serviceId);

  if (!service) {
    return false;
  }

  const violationMessage = getScheduleViolationMessage(
    appointmentAt,
    service.durationMinutes,
  );

  if (violationMessage) {
    return false;
  }

  return appointments
    .filter((appointment) => appointment.status !== "cancelado")
    .every((appointment) => !isOverlapping(appointmentAt, service.durationMinutes, appointment));
}

export function getDateBounds(dateKey: string) {
  const parts = parseDateKey(dateKey);

  if (!parts) {
    return null;
  }

  return {
    start: createBusinessDate({ ...parts, hour: 0, minute: 0 }),
    end: createBusinessDate({ ...parts, hour: 23, minute: 59 }),
  };
}

export function getAvailableSlotsForDate({
  appointments,
  dateKey,
  now = new Date(),
  serviceId,
}: {
  appointments: AppointmentRecordLike[];
  dateKey: string;
  now?: Date;
  serviceId: string;
}) {
  const schedule = getScheduleForDate(dateKey);
  const service = getServiceById(serviceId);
  const dateParts = parseDateKey(dateKey);

  if (!schedule || !service || !dateParts) {
    return [] satisfies AppointmentSlot[];
  }

  const slots: AppointmentSlot[] = [];
  const startMinutes = schedule.startHour * 60;
  const closeMinutes = schedule.endHour * 60;

  for (
    let currentMinutes = startMinutes;
    currentMinutes + service.durationMinutes <= closeMinutes;
    currentMinutes += SLOT_INTERVAL_MINUTES
  ) {
    const appointmentAt = createBusinessDate({
      ...dateParts,
      hour: Math.floor(currentMinutes / 60),
      minute: currentMinutes % 60,
    });

    if (appointmentAt.getTime() <= now.getTime()) {
      continue;
    }

    if (!isSlotAvailable(appointmentAt, serviceId, appointments)) {
      continue;
    }

    slots.push({
      label: formatTimeLabel(appointmentAt),
      value: formatAppointmentInput(appointmentAt),
    });
  }

  return slots;
}

export function getBookableDateOptions({
  appointments,
  now = new Date(),
  serviceId,
}: {
  appointments: AppointmentRecordLike[];
  now?: Date;
  serviceId: string;
}) {
  if (!getServiceById(serviceId)) {
    return [] satisfies AppointmentDateOption[];
  }

  const currentDate = getBusinessDateParts(now);
  const anchorDate = createBusinessDate({
    year: currentDate.year,
    month: currentDate.month,
    day: currentDate.day,
    hour: 12,
    minute: 0,
  });
  const options: AppointmentDateOption[] = [];

  for (let dayOffset = 0; dayOffset < BOOKING_WINDOW_DAYS; dayOffset += 1) {
    const currentDay = new Date(anchorDate.getTime() + dayOffset * DAY_MS);
    const dateKey = formatDateKey(currentDay);
    const slots = getAvailableSlotsForDate({
      appointments,
      dateKey,
      now,
      serviceId,
    });

    if (slots.length === 0) {
      continue;
    }

    options.push({
      label: formatDateOptionLabel(dateKey),
      slotCount: slots.length,
      value: dateKey,
    });
  }

  return options;
}

export function isSameBusinessDay(firstDate: Date, secondDate: Date) {
  return formatDateKey(firstDate) === formatDateKey(secondDate);
}
