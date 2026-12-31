"use client";

import { useRouter } from "next/navigation";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  formatDay,
  formatPhone,
  formatPrice,
  formatTime,
  isPhoneValid,
} from "@/lib/format";
import {
  type Availability,
  getBookingDays,
  getFreeSlots,
  getWeekday,
} from "@/lib/schedule";
import { getService, services } from "@/lib/services";

const OFFLINE = "Sem resposta do servidor. Confira sua conexão e tente de novo.";
const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

const fieldClass =
  "mt-1.5 h-12 w-full rounded-md border border-suave/60 bg-papel px-3 text-base";
const errorClass = "mt-1.5 text-sm font-semibold text-vermelho";

/** Ao escolher com o mouse ou o toque, a próxima etapa entra na tela. */
function useNextStep<T extends HTMLElement>(choice: unknown) {
  const ref = useRef<T>(null);
  const shouldScroll = useRef(false);

  useEffect(() => {
    if (!shouldScroll.current) return;
    shouldScroll.current = false;

    const matches = (query: string) => window.matchMedia(query).matches;
    ref.current?.scrollIntoView({
      behavior: matches("(prefers-reduced-motion: reduce)") ? "auto" : "smooth",
      block: matches("(min-width: 64rem)") ? "nearest" : "start",
    });
  }, [choice]);

  const goNext = useCallback(() => {
    shouldScroll.current = true;
  }, []);

  return [ref, goNext] as const;
}

export function Booking() {
  const router = useRouter();
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [serviceId, setServiceId] = useState("");
  const [chosenDay, setChosenDay] = useState("");
  const [chosenStart, setChosenStart] = useState<number | null>(null);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [slotError, setSlotError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Repetir o envio da mesma escolha usa o mesmo id e não duplica a reserva.
  const attempt = useRef({ choice: "", id: "" });

  const [scheduleRef, goToSchedule] = useNextStep<HTMLElement>(serviceId);
  const [detailsRef, goToDetails] = useNextStep<HTMLElement>(chosenStart);

  const loadAvailability = useCallback(async () => {
    try {
      const response = await fetch("/api/availability", {
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error();
      setAvailability(await response.json());
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => {
      // Em conexão lenta, dá para tocar no serviço antes de o React assumir.
      const early = document.querySelector<HTMLInputElement>(
        'input[name="service"]:checked',
      );
      if (early) setServiceId(early.value);
      return loadAvailability();
    });

    // Quem volta para a aba depois de um tempo vê os horários atuais.
    const refresh = () => {
      if (document.visibilityState === "visible") void loadAvailability();
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [loadAvailability]);

  const service = getService(serviceId);
  const days =
    availability && service
      ? getBookingDays(availability.now).map((day) => ({
          day,
          slots: getFreeSlots(day, service.durationMinutes, availability),
        }))
      : [];
  const current =
    days.find(({ day, slots }) => day === chosenDay && slots.length > 0) ??
    days.find(({ slots }) => slots.length > 0);
  const start =
    chosenStart && current?.slots.includes(chosenStart) ? chosenStart : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!service || !start || isSubmitting) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const phone = String(data.get("phone"));
    const nextErrors = {
      name: name.length < 2 ? "Informe seu nome." : undefined,
      phone: isPhoneValid(phone)
        ? undefined
        : "Informe um telefone com DDD, como (11) 91234-5678.",
    };

    setErrors(nextErrors);
    setSubmitError("");
    setSlotError("");
    if (nextErrors.name || nextErrors.phone) {
      form
        .querySelector<HTMLInputElement>(nextErrors.name ? "#name" : "#phone")
        ?.focus();
      return;
    }

    const choice = `${service.id} ${start}`;
    if (attempt.current.choice !== choice) {
      attempt.current = { choice, id: crypto.randomUUID() };
    }
    const { id } = attempt.current;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/appointments", {
        body: JSON.stringify({
          id,
          serviceId: service.id,
          start: new Date(start).toISOString(),
          customerName: name,
          customerPhone: phone,
          notes: data.get("notes"),
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
        signal: AbortSignal.timeout(15_000),
      });

      if (response.ok) {
        // O botão continua ocupado até a página da reserva abrir.
        router.push(`/reserva/${id}`);
        return;
      }

      const message =
        ((await response.json().catch(() => null)) as { error?: string } | null)
          ?.error ?? OFFLINE;

      if (response.status === 409) {
        await loadAvailability();
        setChosenStart(null);
        setSlotError(message);
        scheduleRef.current?.scrollIntoView({ block: "start" });
      } else {
        setSubmitError(message);
      }
    } catch {
      setSubmitError(OFFLINE);
    }
    setIsSubmitting(false);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-12">
      <div className="grid gap-10">
        <fieldset>
          <legend className="text-xl font-bold text-marinho-forte">
            Serviço
          </legend>
          <div className="mt-3 grid">
            {services.map((option) => (
              <label
                key={option.id}
                onPointerUp={goToSchedule}
                className="grid min-h-16 cursor-pointer grid-cols-[auto_1fr_auto] items-baseline gap-x-3 border-b border-linha px-3 py-2.5 hover:bg-papel has-checked:rounded-md has-checked:border-transparent has-checked:bg-marinho has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-vermelho"
              >
                <input
                  type="radio"
                  name="service"
                  value={option.id}
                  checked={option.id === serviceId}
                  onChange={() => {
                    setServiceId(option.id);
                    setSlotError("");
                  }}
                  className="peer sr-only"
                />
                <span className="font-semibold">{option.name}</span>
                <span
                  aria-hidden
                  className="border-b-2 border-dotted border-current opacity-30"
                />
                <span className="font-semibold">
                  {formatPrice(option.price)}
                </span>
                <span className="col-span-3 text-sm text-suave peer-checked:text-white/85">
                  {option.description}, {option.durationMinutes} min
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <section
          ref={scheduleRef}
          aria-labelledby="horario"
          className="scroll-my-4"
        >
          <h2 id="horario" className="text-xl font-bold">
            Dia e horário
          </h2>
          <p role="alert" className={slotError && errorClass}>
            {slotError}
          </p>

          {!service && (
            <p className="mt-2 text-suave">
              Escolha um serviço para ver os horários livres.
            </p>
          )}
          {service && !availability && !loadFailed && (
            <p className="mt-2 min-h-96 text-suave">Carregando horários…</p>
          )}
          {service && !availability && loadFailed && (
            <div className="mt-2">
              <p>Não foi possível carregar os horários.</p>
              <button
                type="button"
                onClick={loadAvailability}
                className="mt-3 h-11 rounded-md border-2 border-marinho px-4 font-semibold text-marinho"
              >
                Carregar de novo
              </button>
            </div>
          )}
          {service && availability && !current && (
            <p className="mt-2">
              Não há horários livres para esse serviço nas próximas três
              semanas.
            </p>
          )}

          {current && (
            <>
              <div
                role="radiogroup"
                aria-label="Dia"
                className="mt-4 grid grid-cols-7 gap-1"
              >
                {WEEKDAYS.map((weekday) => (
                  <span
                    key={weekday}
                    aria-hidden
                    className="text-center text-sm text-suave"
                  >
                    {weekday}
                  </span>
                ))}
                {days.map(({ day, slots }, index) => (
                  <label
                    key={day}
                    style={
                      index === 0
                        ? { gridColumnStart: getWeekday(day) + 1 }
                        : undefined
                    }
                    className="flex h-12 cursor-pointer items-center justify-center rounded-md bg-papel font-semibold hover:bg-linha has-checked:bg-marinho has-checked:text-white has-disabled:cursor-default has-disabled:bg-transparent has-disabled:font-normal has-disabled:text-suave has-disabled:line-through has-focus-visible:outline-3 has-focus-visible:outline-vermelho"
                  >
                    <input
                      type="radio"
                      name="day"
                      checked={day === current.day}
                      disabled={slots.length === 0}
                      onChange={() => {
                        setChosenDay(day);
                        setChosenStart(null);
                      }}
                      aria-label={formatDay(Date.parse(`${day}T12:00:00Z`))}
                      className="sr-only"
                    />
                    {Number(day.slice(8))}
                  </label>
                ))}
              </div>

              <p className="mt-6 font-semibold first-letter:uppercase">
                {formatDay(current.slots[0])}
              </p>
              <div
                role="radiogroup"
                aria-label="Horário"
                className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6"
              >
                {current.slots.map((slot) => (
                  <label
                    key={slot}
                    onPointerUp={goToDetails}
                    className="flex h-12 cursor-pointer items-center justify-center rounded-md border border-suave/60 bg-papel font-semibold hover:border-marinho has-checked:border-marinho has-checked:bg-marinho has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-vermelho"
                  >
                    <input
                      type="radio"
                      name="start"
                      checked={slot === start}
                      onChange={() => {
                        setChosenStart(slot);
                        setSlotError("");
                      }}
                      className="sr-only"
                    />
                    {formatTime(slot)}
                  </label>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      <section
        ref={detailsRef}
        aria-labelledby="reserva"
        className="scroll-my-4 rounded-lg bg-papel p-5 sm:p-6 lg:sticky lg:top-6"
      >
        <h2 id="reserva" className="text-xl font-bold">
          Sua reserva
        </h2>
        <div aria-live="polite" className="mt-2 min-h-12">
          {service ? (
            <>
              <p className="flex justify-between gap-4 font-semibold">
                <span>{service.name}</span>
                <span>{formatPrice(service.price)}</span>
              </p>
              <p className="text-suave first-letter:uppercase">
                {start
                  ? `${formatDay(start)}, às ${formatTime(start)}`
                  : "Falta escolher o horário"}
              </p>
            </>
          ) : (
            <p className="text-suave">Falta escolher o serviço e o horário</p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isSubmitting}
          className="mt-5 grid gap-4 border-t border-linha pt-5"
        >
          <div>
            <label htmlFor="name" className="font-semibold">
              Nome
            </label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              maxLength={80}
              aria-invalid={Boolean(errors.name)}
              aria-describedby="name-error"
              className={fieldClass}
            />
            <p id="name-error" className={errors.name && errorClass}>
              {errors.name}
            </p>
          </div>
          <div>
            <label htmlFor="phone" className="font-semibold">
              Telefone com DDD
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel-national"
              onChange={(event) => {
                event.target.value = formatPhone(event.target.value);
              }}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby="phone-error"
              className={fieldClass}
            />
            <p id="phone-error" className={errors.phone && errorClass}>
              {errors.phone}
            </p>
          </div>
          <details>
            <summary className="cursor-pointer py-1 text-marinho underline underline-offset-4">
              Incluir observação
            </summary>
            <textarea
              name="notes"
              aria-label="Observação"
              maxLength={280}
              rows={3}
              className={`${fieldClass} h-auto py-2`}
            />
          </details>

          <button
            type="submit"
            disabled={!start || isSubmitting}
            className="h-13 rounded-md bg-vermelho text-lg font-bold text-white hover:bg-vermelho/90 disabled:cursor-not-allowed disabled:bg-linha disabled:text-suave"
          >
            {isSubmitting ? "Reservando…" : "Reservar horário"}
          </button>
          <p role="alert" className={submitError && errorClass}>
            {submitError}
          </p>
          <p className="text-sm text-suave">
            Use dados fictícios: nenhum atendimento acontece. Nome e telefone são
            apagados depois da data reservada.
          </p>
        </form>
      </section>
    </div>
  );
}
