export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50">
      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-12 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-zinc-900">
            BarberTime
          </p>
          <p className="mt-2 text-sm text-zinc-500">
            Sistema de agendamento online para barbearias.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-zinc-900">Horários</p>
          <ul className="mt-2 space-y-1 text-sm text-zinc-500">
            <li>Seg – Sex: 09h às 20h</li>
            <li>Sábado: 09h às 18h</li>
            <li>Domingo: Fechado</li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-zinc-900">Contato</p>
          <ul className="mt-2 space-y-1 text-sm text-zinc-500">
            <li>(11) 99999-0000</li>
            <li>contato@barbertime.com</li>
            <li>Rua das Orquídeas Azuis, 4521 — São Paulo</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-zinc-200 py-4 text-center text-xs text-zinc-400">
        © {new Date().getFullYear()} BarberTime
      </div>
    </footer>
  );
}
