import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StatusBadge } from "@/components/status-badge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const appointments = await prisma.appointment.findMany({
    orderBy: { appointmentAt: "asc" },
  });

  const now = new Date();
  const upcoming = appointments.filter((a) => a.appointmentAt >= now);
  const totalCount = appointments.length;
  const pendingCount = appointments.filter((a) => a.status === "pendente").length;
  const confirmedCount = appointments.filter((a) => a.status === "confirmado").length;
  const completedCount = appointments.filter((a) => a.status === "concluido").length;

  const stats = [
    { label: "Total", value: totalCount, color: "bg-zinc-900 text-white" },
    { label: "Pendentes", value: pendingCount, color: "bg-yellow-50 text-yellow-800 border-yellow-200" },
    { label: "Confirmados", value: confirmedCount, color: "bg-blue-50 text-blue-800 border-blue-200" },
    { label: "Concluídos", value: completedCount, color: "bg-green-50 text-green-800 border-green-200" },
  ];

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            Painel da Barbearia
          </h1>
          <p className="mt-1 text-zinc-500">
            Gerencie seus agendamentos em tempo real.
          </p>
        </div>
        <Link
          href="/#agendar"
          className="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          + Novo agendamento
        </Link>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <article
            key={stat.label}
            className={`rounded-xl border p-5 ${stat.color}`}
          >
            <p className="text-sm font-medium opacity-70">{stat.label}</p>
            <p className="mt-1 text-3xl font-bold">{stat.value}</p>
          </article>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-zinc-900">Próximos agendamentos</h2>

        <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50">
                <tr>
                  <th className="px-4 py-3 font-medium text-zinc-500">Cliente</th>
                  <th className="px-4 py-3 font-medium text-zinc-500">Telefone</th>
                  <th className="px-4 py-3 font-medium text-zinc-500">Serviço</th>
                  <th className="px-4 py-3 font-medium text-zinc-500">Data/Hora</th>
                  <th className="px-4 py-3 font-medium text-zinc-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {upcoming.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-zinc-400">
                      Nenhum agendamento futuro encontrado.
                    </td>
                  </tr>
                ) : (
                  upcoming.map((appointment) => (
                    <tr key={appointment.id} className="transition hover:bg-zinc-50">
                      <td className="px-4 py-3 font-medium text-zinc-900">
                        {appointment.customerName}
                      </td>
                      <td className="px-4 py-3 text-zinc-600">
                        {appointment.customerPhone}
                      </td>
                      <td className="px-4 py-3 text-zinc-600">
                        {appointment.service}
                      </td>
                      <td className="px-4 py-3 text-zinc-600">
                        {new Intl.DateTimeFormat("pt-BR", {
                          dateStyle: "short",
                          timeStyle: "short",
                        }).format(appointment.appointmentAt)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge id={appointment.id} currentStatus={appointment.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
