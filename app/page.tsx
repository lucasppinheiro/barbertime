import { BookingForm } from "@/components/booking-form";
import { prisma } from "@/lib/prisma";
import { services } from "@/lib/services";

export const dynamic = "force-dynamic";

type PublicAppointment = Awaited<
  ReturnType<typeof prisma.appointment.findMany>
>[number];

export default async function Home() {
  const appointments: PublicAppointment[] = await prisma.appointment.findMany({
    orderBy: { appointmentAt: "asc" },
    take: 200,
    where: {
      appointmentAt: {
        gte: new Date(),
      },
      status: {
        not: "cancelado",
      },
    },
  });

  return (
    <>
      <section className="relative overflow-hidden border-b border-stone-900/10 bg-stone-950 text-stone-50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.18),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.06),transparent_28%)]" />
        <div className="absolute inset-y-0 right-0 hidden w-[38%] border-l border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),rgba(251,191,36,0.08))] lg:block" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-6 py-20 sm:py-24 lg:grid-cols-[1.2fr,0.8fr] lg:items-center">
          <div>
            <p className="inline-flex rounded-full border border-amber-400/25 bg-amber-300/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-amber-200">
              Agenda online com validação real
            </p>
            <h1 className="mt-6 max-w-3xl font-[family-name:var(--font-display)] text-6xl uppercase leading-[0.9] tracking-[0.08em] text-white sm:text-7xl lg:text-8xl">
              Corte marcado.
              <br />
              Dia organizado.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-stone-300 sm:text-lg">
              Um fluxo enxuto para portfólio: serviços tipados, slots válidos
              e uma experiência de agendamento direta, sem excesso de camadas.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#agendar"
                className="inline-flex h-12 items-center rounded-full bg-amber-400 px-6 text-sm font-semibold text-stone-950 transition hover:bg-amber-300"
              >
                Reservar horário
              </a>
              <a
                href="#servicos"
                className="inline-flex h-12 items-center rounded-full border border-white/15 px-6 text-sm font-semibold text-stone-100 transition hover:border-amber-300/40 hover:text-amber-100"
              >
                Ver serviços
              </a>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                ["1 profissional", "Fluxo pensado para uma agenda individual."],
                ["Slots de 15 min", "Horários gerados com base no expediente."],
                ["Confirmação clara", "Resumo final com os detalhes do atendimento."],
              ].map(([title, copy]) => (
                <div
                  key={title}
                  className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4"
                >
                  <p className="text-sm font-semibold text-amber-200">{title}</p>
                  <p className="mt-2 text-sm text-stone-300">{copy}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.28em] text-amber-200">
              <span>Semana ativa</span>
              <span>{appointments.length} horários futuros</span>
            </div>
            <div className="mt-6 grid gap-3">
              {services.slice(0, 4).map((service, index) => (
                <article
                  key={service.id}
                  className="rounded-[1.5rem] border border-white/8 bg-stone-950/60 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        0{index + 1}
                      </p>
                      <h2 className="mt-2 text-lg font-semibold text-white">
                        {service.name}
                      </h2>
                    </div>
                    <span className="rounded-full bg-amber-400 px-3 py-1 text-sm font-semibold text-stone-950">
                      {service.priceLabel}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-stone-300">{service.description}</p>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.22em] text-amber-200">
                    {service.durationMinutes} min
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="servicos" className="py-18">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-700">
                Catálogo de serviços
              </p>
              <h2 className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
                Escolha um atendimento que faça sentido para o seu horário.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-stone-600">
              Cada serviço tem duração configurada. Os slots disponíveis já saem
              filtrados para evitar conflitos e horários fora do expediente.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.id}
                className="group rounded-[2rem] border border-stone-300 bg-[var(--surface)] p-6 transition hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-[0_20px_50px_rgba(27,20,12,0.08)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-xl font-semibold text-stone-950">
                    {service.name}
                  </h3>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900">
                    {service.priceLabel}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  {service.description}
                </p>
                <div className="mt-5 flex items-center justify-between text-sm">
                  <span className="font-semibold text-stone-950">
                    {service.durationMinutes} min
                  </span>
                  <span className="text-stone-500">Slot inteligente</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-stone-900/10 bg-white/60 py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-3">
          {[
            [
              "Fluxo público convincente",
              "A home e o formulário contam a história do projeto sem depender de backoffice.",
            ],
            [
              "Regra simples, mas real",
              "Sem domingo, sem conflito de horário e sem slot fora do expediente.",
            ],
            [
              "Escopo certo para portfólio",
              "Sem inflar o projeto com pagamentos, multi-unidade ou áreas privadas desnecessárias.",
            ],
          ].map(([title, copy]) => (
            <div
              key={title}
              className="rounded-[1.75rem] border border-stone-300 bg-stone-50 p-6"
            >
              <p className="text-lg font-semibold text-stone-950">{title}</p>
              <p className="mt-3 text-sm leading-6 text-stone-600">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="agendar" className="py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-[0.72fr,1fr] lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-700">
              Agendamento
            </p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
              Reserve um horário que já esteja disponível.
            </h2>
            <p className="mt-4 text-sm leading-7 text-stone-600">
              O formulário considera expediente, duração do serviço, horários
              passados e conflitos com atendimentos já cadastrados.
            </p>

            <div className="mt-8 rounded-[2rem] border border-stone-300 bg-white px-5 py-5">
              <p className="text-sm font-semibold text-stone-950">Expediente</p>
              <ul className="mt-3 space-y-2 text-sm text-stone-600">
                <li>Seg a Sex: 09:00 às 20:00</li>
                <li>Sábado: 09:00 às 18:00</li>
                <li>Domingo: fechado</li>
              </ul>
            </div>
          </div>

          <div className="self-start">
            <BookingForm
              existingAppointments={appointments.map((appointment) => ({
                appointmentAt: appointment.appointmentAt.toISOString(),
                id: appointment.id,
                service: appointment.service,
                status: appointment.status,
              }))}
            />
          </div>
        </div>
      </section>

      <section className="border-t border-stone-900/10 bg-stone-950 py-18 text-stone-50">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200">
              Como funciona
            </p>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-5xl uppercase tracking-[0.12em] text-white">
              Um agendamento simples do início ao fim.
            </h2>
            <p className="mt-3 text-stone-300">
              A proposta aqui é direta: escolher um serviço, reservar um horário
              válido e sair com um resumo claro do atendimento.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              [
                "Reserva confirmada",
                "Assim que você envia o formulário, o resumo final mostra serviço, horário e contato usado no pedido.",
              ],
              [
                "Antes do atendimento",
                "Chegue com alguns minutos de antecedência e use o campo de observações para qualquer preferência.",
              ],
              [
                "Contato direto",
                "Se surgir algum ajuste, o caminho ideal é falar direto pelo telefone exibido na página.",
              ],
            ].map(([title, copy]) => (
              <article
                key={title}
                className="rounded-[2rem] border border-white/10 bg-white/5 p-6"
              >
                <p className="text-lg font-semibold text-amber-100">{title}</p>
                <p className="mt-3 text-sm leading-6 text-stone-300">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
