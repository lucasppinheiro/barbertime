import Link from "next/link";

export default function ReservationNotFound() {
  return (
    <div className="max-w-xl pt-4 sm:pt-8">
      <h1 className="text-4xl font-extrabold">
        Reserva não encontrada
      </h1>
      <p className="mt-4">
        Confira se o link está completo. As reservas são apagadas um dia depois
        do atendimento.
      </p>
      <p className="mt-6">
        <Link
          href="/"
          className="font-semibold text-marinho underline underline-offset-4"
        >
          Reservar um horário
        </Link>
      </p>
    </div>
  );
}
