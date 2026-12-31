import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReservationActions } from "@/components/reservation-actions";
import { formatDay, formatPrice, formatTime } from "@/lib/format";
import { getReservation } from "@/lib/reservation";
import { getService } from "@/lib/services";

export const metadata: Metadata = {
  title: "Sua reserva",
  robots: { index: false },
};

export default async function ReservationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const reservation = await getReservation(id);
  const service = reservation && getService(reservation.service);
  if (!service) notFound();

  const { canceledAt, customerName, startsAt, endsAt } = reservation;

  return (
    <div className="max-w-xl pt-4 sm:pt-8">
      <h1 className="text-4xl font-extrabold sm:text-5xl">
        {canceledAt ? "Reserva cancelada" : "Horário reservado"}
      </h1>
      <div className="mt-8 rounded-lg bg-papel p-5 sm:p-6">
        <p
          className={`text-2xl font-bold text-marinho-forte first-letter:uppercase ${canceledAt ? "line-through" : ""}`}
        >
          {formatDay(startsAt)}, às {formatTime(startsAt)}
        </p>
        <p className="mt-2">
          {service.name}, até {formatTime(endsAt)}. {formatPrice(service.price)},
          pago na barbearia.
        </p>
        <p className="mt-1 text-suave">Em nome de {customerName}</p>
      </div>

      {canceledAt ? (
        <p className="mt-6">O horário voltou para a agenda.</p>
      ) : (
        <ReservationActions id={id} />
      )}
      <p className="mt-8">
        <Link
          href="/"
          className="font-semibold text-marinho underline underline-offset-4"
        >
          Reservar outro horário
        </Link>
      </p>
    </div>
  );
}
