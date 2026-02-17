import Link from "next/link";
import { BookingForm } from "@/components/booking-form";
import { services } from "@/lib/services";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-zinc-900">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />
        <div className="relative mx-auto max-w-5xl px-6 py-24 sm:py-32">
          <p className="inline-block rounded-full bg-indigo-600/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Agende online — sem espera
          </p>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Seu estilo começa com um bom corte.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-zinc-400">
            Escolha o serviço, selecione o horário e pronto. Agendamento rápido, sem ligação, direto pelo site.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#agendar"
              className="inline-flex h-12 items-center rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700"
            >
              Agendar agora
            </a>
            <a
              href="#servicos"
              className="inline-flex h-12 items-center rounded-lg border border-zinc-700 px-6 text-sm font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
            >
              Ver serviços
            </a>
          </div>
        </div>
      </section>

      <section id="servicos" className="bg-white py-20">
        <div className="mx-auto max-w-5xl px-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Nossos serviços
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">
            Escolha o que combina com você
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.name}
                className="group rounded-xl border border-zinc-200 p-5 transition hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-zinc-900">{service.name}</h3>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-sm font-bold text-indigo-700">
                    {service.price}
                  </span>
                </div>
                <p className="mt-2 text-sm text-zinc-500">{service.description}</p>
                <p className="mt-3 text-xs font-medium text-zinc-400">
                  {service.duration}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="agendar" className="bg-zinc-50 py-20">
        <div className="mx-auto max-w-2xl px-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Agendamento
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">
            Reserve seu horário
          </h2>
          <p className="mt-2 text-zinc-500">
            Preencha o formulário abaixo e garanta seu atendimento sem fila.
          </p>

          <BookingForm />
        </div>
      </section>

      <section className="bg-zinc-900 py-16 text-center">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Quer gerenciar os agendamentos?
          </h2>
          <p className="mt-3 text-zinc-400">
            Acesse o painel para visualizar, confirmar e organizar os horários.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex h-12 items-center rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700"
          >
            Abrir painel
          </Link>
        </div>
      </section>
    </>
  );
}
