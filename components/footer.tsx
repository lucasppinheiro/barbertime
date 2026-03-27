export function Footer() {
  return (
    <footer className="border-t border-stone-900/10 bg-stone-950 text-stone-200">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.16em] text-amber-200">
            BarberTime
          </p>
          <p className="mt-2 text-sm text-stone-400">
            Projeto pessoal de agenda para barbearia com foco em UX e credibilidade.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-amber-100">Horários</p>
          <ul className="mt-2 space-y-1 text-sm text-stone-400">
            <li>Seg a Sex: 09h às 20h</li>
            <li>Sábado: 09h às 18h</li>
            <li>Domingo: Fechado</li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-amber-100">Contato</p>
          <ul className="mt-2 space-y-1 text-sm text-stone-400">
            <li>(11) 99999-0000</li>
            <li>contato@barbertime.com</li>
            <li>Rua das Orquídeas Azuis, 4521 - São Paulo</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} BarberTime
      </div>
    </footer>
  );
}
