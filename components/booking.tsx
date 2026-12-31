"use client";

import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ServiceIcon } from "@/components/service-icon";
import {
  formatDay,
  formatPhone,
  formatPrice,
  formatTime,
  getDayParts,
  isPhoneValid,
} from "@/lib/format";
import {
  type Availability,
  DAY,
  getBookingDays,
  getFreeSlots,
  toDay,
} from "@/lib/schedule";
import { getService, serviceGroups } from "@/lib/services";

const OFFLINE = "Sem resposta do servidor. Confira sua conexão e tente de novo.";
const DAYS_AT_FIRST = 7;
const TITLES = [
  "Escolha o serviço",
  "Escolha o dia e o horário",
  "Informe seus dados",
];

const fieldClass =
  "mt-1.5 h-13 w-full rounded-xl border border-suave/60 bg-white px-4 text-base";
const errorClass = "mt-1.5 text-sm font-semibold text-vermelho";
const choiceClass =
  "cursor-pointer rounded-xl bg-superficie hover:bg-linha active:bg-linha";

function getPeriod(slot: number) {
  const time = formatTime(slot);
  return time < "12:00" ? "Manhã" : time < "18:00" ? "Tarde" : "Noite";
}

export function Booking() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [serviceId, setServiceId] = useState("");
  const [showAllDays, setShowAllDays] = useState(false);
  const [chosenDay, setChosenDay] = useState("");
  const [chosenStart, setChosenStart] = useState<number | null>(null);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [slotError, setSlotError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Repetir o envio da mesma escolha usa o mesmo id e não duplica a reserva.
  const attempt = useRef({ choice: "", id: "" });
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(0);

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
    // O serviço fica no endereço, e a etapa, no histórico. Assim, o botão de
    // voltar do celular volta uma etapa em vez de sair do site.
    const restore = () => {
      const id = new URLSearchParams(window.location.search).get("servico");
      const isKnown = Boolean(getService(id ?? ""));
      if (isKnown) setServiceId(id!);
      setStep(isKnown ? (window.history.state?.step ?? 1) : 0);
    };
    void Promise.resolve().then(() => {
      if (window.history.state?.step === 2) {
        window.history.replaceState({ step: 1 }, "");
      }
      restore();
      return loadAvailability();
    });

    // Quem volta para a aba depois de um tempo vê os horários atuais.
    const refresh = () => {
      if (document.visibilityState === "visible") void loadAvailability();
    };
    window.addEventListener("popstate", restore);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("popstate", restore);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [loadAvailability]);

  const service = getService(serviceId);
  const days =
    availability && service
      ? getBookingDays(availability.now)
          .map((day) => ({
            day,
            slots: getFreeSlots(day, service.durationMinutes, availability),
          }))
          .filter(({ slots }) => slots.length > 0)
      : [];
  const current = days.find(({ day }) => day === chosenDay) ?? days[0];
  const start =
    chosenStart && current?.slots.includes(chosenStart) ? chosenStart : null;
  // Se o horário escolhido foi ocupado enquanto isso, volta para a agenda.
  const activeStep = step === 2 && !start ? 1 : step;

  useEffect(() => {
    if (shownStep.current === activeStep) return;
    shownStep.current = activeStep;
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, [activeStep]);

  function goTo(nextStep: number, id = serviceId) {
    window.history.pushState(
      { step: nextStep },
      "",
      nextStep === 0 ? "/" : `/?servico=${id}`,
    );
    setStep(nextStep);
  }

  function chooseService(event: MouseEvent, id: string) {
    // Abrir em outra aba continua funcionando.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    setServiceId(id);
    setSlotError("");
    goTo(1, id);
  }

  function nameDay(day: string) {
    if (!availability) return "";
    if (day === toDay(availability.now)) return "hoje";
    if (day === toDay(availability.now + DAY)) return "amanhã";
    return getDayParts(Date.parse(`${day}T12:00:00Z`)).weekday;
  }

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
        goTo(1);
      } else {
        setSubmitError(message);
      }
    } catch {
      setSubmitError(OFFLINE);
    }
    setIsSubmitting(false);
  }

  const startParts = start && getDayParts(start);
  const steps = [
    { name: "Serviço", choice: service?.name },
    {
      name: "Horário",
      choice:
        startParts &&
        `${startParts.day} ${startParts.month}, ${formatTime(start)}`,
    },
    { name: "Seus dados", choice: undefined },
  ];
  const periods = ["Manhã", "Tarde", "Noite"]
    .map((name) => ({
      name,
      slots: current?.slots.filter((slot) => getPeriod(slot) === name) ?? [],
    }))
    .filter(({ slots }) => slots.length > 0);

  return (
    <>
      <nav aria-label="Etapas da reserva" className="pt-2 sm:pt-4">
        <ol className="grid grid-cols-3 gap-2">
          {steps.map(({ name, choice }, index) => {
            const isDone = index < activeStep;
            const content = (
              <>
                <span className={isDone ? "text-suave" : ""}>
                  {index + 1}. {name}
                </span>
                {isDone && (
                  <span className="block font-semibold text-azul underline underline-offset-4">
                    {choice}
                  </span>
                )}
              </>
            );

            return (
              <li
                key={name}
                aria-current={index === activeStep ? "step" : undefined}
                className={`min-h-14 border-t-4 pt-2 text-sm ${index <= activeStep ? "border-azul" : "border-linha text-suave"} ${index === activeStep ? "font-bold" : ""}`}
              >
                {isDone ? (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => goTo(index)}
                    className="w-full cursor-pointer text-left hover:text-azul-forte"
                  >
                    {content}
                  </button>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <h1
        ref={titleRef}
        tabIndex={-1}
        className="mt-5 text-3xl font-extrabold tracking-tight sm:mt-7 sm:text-4xl"
      >
        {TITLES[activeStep]}
      </h1>

      {activeStep === 0 && (
        <>
          {serviceGroups.map((group) => (
            <section key={group.name} aria-label={group.name} className="mt-6">
              <h2 className="font-bold">{group.name}</h2>
              <ul className="mt-2.5 grid gap-3 min-[56rem]:grid-cols-2">
                {group.services.map((option) => (
                  <li key={option.id}>
                    <a
                      // Sem JavaScript carregado, o toque também leva aos horários.
                      href={`/?servico=${option.id}`}
                      onClick={(event) => chooseService(event, option.id)}
                      className={`${choiceClass} flex min-h-21 items-center gap-4 px-4 py-3 ${option.id === serviceId ? "ring-2 ring-azul" : ""}`}
                    >
                      <ServiceIcon id={option.id} />
                      <span className="flex-1">
                        <span className="block text-lg leading-snug font-bold">
                          {option.name}
                        </span>
                        <span className="text-sm text-suave">
                          {option.description}
                        </span>
                      </span>
                      <span className="text-right whitespace-nowrap">
                        <span className="block text-lg leading-snug font-bold">
                          {formatPrice(option.price)}
                        </span>
                        <span className="text-sm text-suave">
                          {option.durationMinutes} min
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="mt-6 text-balance text-suave">
            Segunda a sexta, das 9h às 20h. Sábado, das 9h às 18h.
          </p>
        </>
      )}

      {activeStep === 1 && (
        <div className="mt-5">
          <p
            role="alert"
            className={
              slotError &&
              "mb-5 rounded-xl border-2 border-vermelho px-4 py-3 font-semibold text-vermelho"
            }
          >
            {slotError}
          </p>

          {!availability && !loadFailed && (
            <p className="text-suave">Carregando horários…</p>
          )}
          {!availability && loadFailed && (
            <>
              <p>Não foi possível carregar os horários.</p>
              <button
                type="button"
                onClick={loadAvailability}
                className="mt-4 h-12 cursor-pointer rounded-xl bg-azul px-5 font-semibold text-white hover:bg-azul-forte"
              >
                Carregar de novo
              </button>
            </>
          )}
          {availability && !current && (
            <p>
              Não há horários livres para esse serviço nas próximas três
              semanas.
            </p>
          )}

          {current && (
            <>
              <div
                role="radiogroup"
                aria-label="Dia"
                className="grid grid-cols-4 gap-2 sm:grid-cols-8"
              >
                {(showAllDays ? days : days.slice(0, DAYS_AT_FIRST)).map(
                  ({ day }) => {
                    const noon = Date.parse(`${day}T12:00:00Z`);
                    const parts = getDayParts(noon);
                    return (
                      <label
                        key={day}
                        className={`${choiceClass} flex h-21 flex-col items-center justify-center text-sm leading-tight text-suave has-checked:bg-azul has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-azul`}
                      >
                        <input
                          type="radio"
                          name="day"
                          checked={day === current.day}
                          onChange={() => {
                            setChosenDay(day);
                            setChosenStart(null);
                          }}
                          aria-label={formatDay(noon)}
                          className="peer sr-only"
                        />
                        <span className="first-letter:uppercase">
                          {nameDay(day)}
                        </span>
                        <span className="text-2xl font-bold text-texto peer-checked:text-white">
                          {parts.day}
                        </span>
                        <span>{parts.month}</span>
                      </label>
                    );
                  },
                )}
                {!showAllDays && days.length > DAYS_AT_FIRST && (
                  <button
                    type="button"
                    onClick={() => setShowAllDays(true)}
                    className="h-21 cursor-pointer rounded-xl border-2 border-linha text-sm font-semibold text-azul hover:border-azul"
                  >
                    Mais dias
                  </button>
                )}
              </div>

              {periods.map(({ name, slots }) => (
                <section key={name} aria-label={name} className="mt-6">
                  <h2 className="font-bold">{name}</h2>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {slots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          setChosenDay(current.day);
                          setChosenStart(slot);
                          setSlotError("");
                          goTo(2);
                        }}
                        className={`${choiceClass} h-13 font-semibold ${slot === start ? "ring-2 ring-azul" : ""}`}
                      >
                        {formatTime(slot)}
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </>
          )}
        </div>
      )}

      {/* O formulário continua montado para não perder o que foi digitado. */}
      <div hidden={activeStep !== 2} className="mt-6">
        {service && start && (
          <div className="flex items-center gap-4 rounded-xl bg-superficie p-4">
            <ServiceIcon id={service.id} />
            <p className="flex-1">
              <span className="block text-lg leading-snug font-bold first-letter:uppercase">
                {formatDay(start)},{" "}
                <span className="whitespace-nowrap">às {formatTime(start)}</span>
              </span>
              <span className="text-suave">
                {service.name}, {formatPrice(service.price)} na barbearia
              </span>
            </p>
          </div>
        )}
        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isSubmitting}
          className="mt-6 grid gap-5"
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
            <summary className="cursor-pointer py-1 text-azul underline underline-offset-4">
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

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-14 w-full cursor-pointer rounded-xl bg-azul text-lg font-bold text-white hover:bg-azul-forte disabled:cursor-default disabled:opacity-70"
            >
              {isSubmitting ? "Reservando…" : "Reservar horário"}
            </button>
            <p role="alert" className={submitError && errorClass}>
              {submitError}
            </p>
          </div>
          <p className="text-sm text-suave">
            Use dados fictícios: nenhum atendimento acontece. Nome e telefone são
            apagados depois da data reservada.
          </p>
        </form>
      </div>
    </>
  );
}
