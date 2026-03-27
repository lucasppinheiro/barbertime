"use client";

import { useEffect, useMemo } from "react";
import {
  getAvailableSlotsForDate,
  getBookableDateOptions,
  type AppointmentRecordLike,
} from "@/lib/appointments";
import { getServiceById } from "@/lib/services";

export function DateTimePicker({
  appointmentAt,
  appointments,
  error,
  onAppointmentChange,
  onDateChange,
  selectedDate,
  serviceId,
}: {
  appointmentAt: string;
  appointments: AppointmentRecordLike[];
  error?: string;
  onAppointmentChange: (value: string) => void;
  onDateChange: (value: string) => void;
  selectedDate: string;
  serviceId: string;
}) {
  const dateOptions = useMemo(
    () =>
      serviceId
        ? getBookableDateOptions({
            appointments,
            serviceId,
          })
        : [],
    [appointments, serviceId],
  );
  const slotOptions = useMemo(
    () =>
      serviceId && selectedDate
        ? getAvailableSlotsForDate({
            appointments,
            dateKey: selectedDate,
            serviceId,
          })
        : [],
    [appointments, selectedDate, serviceId],
  );
  const service = getServiceById(serviceId);

  const inputClass =
    "h-12 w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 text-sm text-stone-950 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 disabled:cursor-not-allowed disabled:opacity-60";

  useEffect(() => {
    if (!serviceId) {
      if (selectedDate) {
        onDateChange("");
      }
      if (appointmentAt) {
        onAppointmentChange("");
      }
      return;
    }

    if (dateOptions.length === 0) {
      if (selectedDate) {
        onDateChange("");
      }
      if (appointmentAt) {
        onAppointmentChange("");
      }
      return;
    }

    const nextDate = dateOptions.some((option) => option.value === selectedDate)
      ? selectedDate
      : dateOptions[0]?.value ?? "";

    if (nextDate !== selectedDate) {
      onDateChange(nextDate);
      return;
    }

    if (!slotOptions.some((option) => option.value === appointmentAt)) {
      onAppointmentChange(slotOptions[0]?.value ?? "");
    }
  }, [
    appointmentAt,
    dateOptions,
    onAppointmentChange,
    onDateChange,
    selectedDate,
    serviceId,
    slotOptions,
  ]);

  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-[1.4fr,1fr]">
        <div>
          <label
            htmlFor="appointmentDate"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.24em] text-stone-500"
          >
            Data
          </label>
          <select
            id="appointmentDate"
            value={selectedDate}
            onChange={(event) => onDateChange(event.target.value)}
            disabled={!serviceId || dateOptions.length === 0}
            className={inputClass}
          >
            {!serviceId && <option value="">Escolha primeiro o serviço</option>}
            {serviceId && dateOptions.length === 0 && (
              <option value="">Nenhuma data disponível</option>
            )}
            {dateOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label} ({option.slotCount} slots)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="appointmentTime"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.24em] text-stone-500"
          >
            Horário
          </label>
          <select
            id="appointmentTime"
            value={appointmentAt}
            onChange={(event) => onAppointmentChange(event.target.value)}
            disabled={!serviceId || !selectedDate || slotOptions.length === 0}
            className={inputClass}
          >
            {!selectedDate && <option value="">Escolha uma data</option>}
            {selectedDate && slotOptions.length === 0 && (
              <option value="">Nenhum slot livre</option>
            )}
            {slotOptions.map((slot) => (
              <option key={slot.value} value={slot.value}>
                {slot.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {service && (
        <div className="rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-600">
          <p className="font-semibold text-stone-900">{service.name}</p>
          <p className="mt-1">{service.priceLabel} • {service.durationMinutes} min</p>
          <p className="mt-1 text-xs text-stone-500">
            Slots em passos de 15 min dentro do expediente.
          </p>
        </div>
      )}

      {!serviceId && (
        <p className="text-sm text-stone-500">
          Escolha um serviço para ver os dias e horários disponíveis.
        </p>
      )}

      {serviceId && dateOptions.length === 0 && (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Não há mais slots livres para esse serviço nos próximos 21 dias.
        </p>
      )}

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}
