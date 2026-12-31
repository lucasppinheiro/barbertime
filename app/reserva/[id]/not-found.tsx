import Link from "next/link";

export default function ReservationNotFound() {
  return (
    <div className="pt-4 sm:pt-8">
      <h1 className="text-3xl font-extrabold sm:text-4xl">
        Reserva não encontrada
      </h1>
      <p className="mt-4">
        Confira se o link está completo. As reservas são apagadas um dia depois
        do atendimento.
      </p>
      <p className="mt-6">
        <Link
          href="/"
          className="font-semibold text-azul underline underline-offset-4"
        >
          Reservar um horário
        </Link>
      </p>
    </div>
  );
}
