"use client";

import { FormEvent, useState } from "react";
import { services } from "@/lib/services";
import { DateTimePicker } from "@/components/date-time-picker";

export function BookingForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      customerName: String(formData.get("customerName") ?? "").trim(),
      customerPhone: String(formData.get("customerPhone") ?? "").trim(),
      service: String(formData.get("service") ?? ""),
      appointmentAt: String(formData.get("appointmentAt") ?? ""),
      notes: String(formData.get("notes") ?? "").trim(),
    };

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "Erro ao enviar agendamento.");
      }

      setSuccess(true);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível concluir o agendamento.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="mt-8 space-y-4">
        <div className="rounded-xl border border-green-200 bg-green-50 p-8 text-center">
          <h3 className="text-lg font-semibold text-green-800">Agendamento confirmado!</h3>
          <p className="mt-1 text-sm text-green-600">
            Obrigado pela preferência. Nos vemos no horário combinado.
          </p>
          <button
            onClick={() => setSuccess(false)}
            className="mt-5 inline-flex h-10 items-center rounded-md bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700"
          >
            Fazer novo agendamento
          </button>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-5">
          <p className="text-sm font-semibold text-indigo-800">Notificação via WhatsApp</p>
          <p className="mt-1 text-sm text-indigo-600">
            Uma mensagem de confirmação foi enviada para o número informado com os detalhes do agendamento.
          </p>
          <p className="mt-2 text-xs text-indigo-400">
            (Simulação — em produção seria integrado com a API do WhatsApp Business)
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 grid gap-5 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="customerName" className="mb-1.5 block text-sm font-medium text-zinc-700">
            Nome completo
          </label>
          <input
            id="customerName"
            name="customerName"
            required
            placeholder="Ex: João Silva"
            className="h-11 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="customerPhone" className="mb-1.5 block text-sm font-medium text-zinc-700">
            Telefone / WhatsApp
          </label>
          <input
            id="customerPhone"
            name="customerPhone"
            required
            placeholder="(11) 99999-0000"
            className="h-11 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="service" className="mb-1.5 block text-sm font-medium text-zinc-700">
            Serviço
          </label>
          <select
            id="service"
            name="service"
            required
            defaultValue=""
            className="h-11 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="" disabled>
              Selecione o serviço
            </option>
            {services.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name} — {s.price}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-700">
            Data e horário
          </label>
          <DateTimePicker name="appointmentAt" required />
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-zinc-700">
          Observações <span className="text-zinc-400">(opcional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          placeholder="Ex: quero o degradê mais alto, chego 5 min atrasado..."
          className="min-h-24 w-full rounded-lg border border-zinc-300 bg-zinc-50 p-3 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-12 items-center justify-center rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Enviando..." : "Confirmar agendamento"}
      </button>
    </form>
  );
}
