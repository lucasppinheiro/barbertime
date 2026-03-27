"use client";

import { FormEvent, useState } from "react";
import {
  formatAppointmentDate,
  formatPhoneDisplay,
  formatPhoneInput,
  type AppointmentRecordLike,
} from "@/lib/appointments";
import {
  createAppointmentSchema,
  getFieldErrors,
} from "@/lib/appointment-schemas";
import { DateTimePicker } from "@/components/date-time-picker";
import { getServiceById, services } from "@/lib/services";

type BookingFormProps = {
  existingAppointments: AppointmentRecordLike[];
};

type BookingFormState = {
  appointmentAt: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  selectedDate: string;
  serviceId: string;
};

type BookingSuccessState = {
  customerName: string;
  customerPhone: string;
  notes: string;
  scheduleLabel: string;
  serviceName: string;
};

const initialFormState: BookingFormState = {
  appointmentAt: "",
  customerName: "",
  customerPhone: "",
  notes: "",
  selectedDate: "",
  serviceId: "",
};

export function BookingForm({ existingAppointments }: BookingFormProps) {
  const [appointments, setAppointments] = useState(existingAppointments);
  const [form, setForm] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<BookingSuccessState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const selectedService = getServiceById(form.serviceId);

  function clearFieldError(fieldName: string) {
    setFieldErrors((current) => {
      if (!current[fieldName]) {
        return current;
      }

      const nextErrors = { ...current };
      delete nextErrors[fieldName];
      return nextErrors;
    });
  }

  function updateField(fieldName: keyof BookingFormState, value: string) {
    setForm((current) => ({
      ...current,
      [fieldName]: value,
    }));
    clearFieldError(fieldName);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = createAppointmentSchema.safeParse({
      appointmentAt: form.appointmentAt,
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      notes: form.notes,
      serviceId: form.serviceId,
    });

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "Erro ao enviar agendamento.");
      }

      const data = (await response.json()) as {
        appointmentAt: string;
        customerPhone: string;
        id: string;
        service: string;
        status: string;
      };

      setAppointments((current) => [
        ...current,
        {
          appointmentAt: data.appointmentAt,
          id: data.id,
          service: data.service,
          status: data.status,
        },
      ]);
      setSuccess({
        customerName: parsed.data.customerName,
        customerPhone: formatPhoneDisplay(data.customerPhone),
        notes: parsed.data.notes ?? "",
        scheduleLabel: formatAppointmentDate(data.appointmentAt),
        serviceName: selectedService?.name ?? "Serviço selecionado",
      });
      setForm(initialFormState);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível concluir o agendamento.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="mt-8 space-y-4">
        <div className="rounded-[2rem] border border-emerald-200 bg-emerald-50 p-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-700">
            Agendamento criado
          </p>
          <h3 className="mt-3 text-2xl font-semibold text-emerald-950">
            Horário reservado com sucesso.
          </h3>
          <p className="mt-2 text-sm text-emerald-800">
            Guarde este resumo. Ele concentra os dados principais do seu atendimento.
          </p>

          <div className="mx-auto mt-6 max-w-md rounded-[1.5rem] border border-emerald-200 bg-white px-5 py-4 text-left shadow-sm">
            <p className="text-sm font-semibold text-stone-900">{success.serviceName}</p>
            <p className="mt-1 text-sm text-stone-600">{success.scheduleLabel}</p>
            <p className="mt-1 text-sm text-stone-600">
              Cliente: {success.customerName}
            </p>
            <p className="mt-1 text-sm text-stone-600">
              Contato: {success.customerPhone}
            </p>
            <p className="mt-1 text-sm text-stone-600">
              Observações: {success.notes || "Nenhuma observação informada."}
            </p>
          </div>

          <div className="mx-auto mt-4 max-w-md rounded-[1.5rem] border border-emerald-200 bg-emerald-100/60 px-5 py-4 text-left">
            <p className="text-sm font-semibold text-emerald-950">Próximos passos</p>
            <ul className="mt-2 space-y-2 text-sm text-emerald-900">
              <li>Guarde este horário para consulta rápida.</li>
              <li>Chegue com 5 minutos de antecedência para evitar atrasos.</li>
              <li>Se precisar ajustar algo, use o telefone informado no rodapé.</li>
            </ul>
          </div>

          <button
            onClick={() => setSuccess(null)}
            className="mt-6 inline-flex h-11 items-center rounded-full bg-stone-950 px-5 text-sm font-semibold text-amber-50 transition hover:bg-stone-800"
          >
            Fazer novo agendamento
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 grid gap-5 rounded-[2rem] border border-stone-300 bg-[var(--surface)] p-6 shadow-[0_24px_80px_rgba(24,18,10,0.08)] sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="customerName"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.24em] text-stone-500"
          >
            Nome completo
          </label>
          <input
            id="customerName"
            name="customerName"
            autoComplete="name"
            placeholder="Ex: João Silva"
            value={form.customerName}
            onChange={(event) => updateField("customerName", event.target.value)}
            className="h-12 w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15"
          />
          {fieldErrors.customerName && (
            <p className="mt-1.5 text-sm font-medium text-red-600">
              {fieldErrors.customerName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="customerPhone"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.24em] text-stone-500"
          >
            Telefone
          </label>
          <input
            id="customerPhone"
            name="customerPhone"
            autoComplete="tel"
            inputMode="tel"
            placeholder="(11) 99999-0000"
            value={form.customerPhone}
            onChange={(event) =>
              updateField("customerPhone", formatPhoneInput(event.target.value))
            }
            className="h-12 w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15"
          />
          {fieldErrors.customerPhone && (
            <p className="mt-1.5 text-sm font-medium text-red-600">
              {fieldErrors.customerPhone}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="service"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.24em] text-stone-500"
          >
            Serviço
          </label>
          <select
            id="service"
            name="serviceId"
            value={form.serviceId}
            onChange={(event) => {
              clearFieldError("serviceId");
              setForm((current) => ({
                ...current,
                appointmentAt: "",
                selectedDate: "",
                serviceId: event.target.value,
              }));
            }}
            className="h-12 w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15"
          >
            <option value="">Selecione o serviço</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} - {service.priceLabel}
              </option>
            ))}
          </select>
          {fieldErrors.serviceId && (
            <p className="mt-1.5 text-sm font-medium text-red-600">
              {fieldErrors.serviceId}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            Data e horário
          </label>
          <DateTimePicker
            appointmentAt={form.appointmentAt}
            appointments={appointments}
            error={fieldErrors.appointmentAt}
            onAppointmentChange={(value) => updateField("appointmentAt", value)}
            onDateChange={(value) => updateField("selectedDate", value)}
            selectedDate={form.selectedDate}
            serviceId={form.serviceId}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="notes"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.24em] text-stone-500"
        >
          Observações <span className="text-stone-400">(opcional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          maxLength={280}
          placeholder="Ex: prefiro acabamento na tesoura, chego com 5 min de antecedência..."
          value={form.notes}
          onChange={(event) => updateField("notes", event.target.value)}
          className="min-h-24 w-full rounded-2xl border border-stone-300 bg-stone-50 p-4 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15"
        />
        <div className="mt-1 flex items-center justify-between gap-4 text-xs text-stone-500">
          <span>Uso opcional para preferência de atendimento.</span>
          <span>{form.notes.length}/280</span>
        </div>
      </div>

      {error && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      {selectedService && (
        <div className="rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-600">
          <p className="font-semibold text-stone-900">Resumo do serviço</p>
          <p className="mt-1">{selectedService.description}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-12 items-center justify-center rounded-full bg-stone-950 px-6 text-sm font-semibold text-amber-50 shadow-lg shadow-stone-950/10 transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Enviando..." : "Confirmar agendamento"}
      </button>
    </form>
  );
}
