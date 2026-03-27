import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-900/10 bg-[var(--background)] shadow-[0_10px_30px_rgba(25,20,16,0.04)]">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.18em] text-stone-950">
            BarberTime
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/"
            className="rounded-full px-3 py-2 font-medium text-stone-600 transition hover:bg-stone-950/5 hover:text-stone-950"
          >
            Início
          </Link>
          <Link
            href="/#servicos"
            className="rounded-full px-3 py-2 font-medium text-stone-600 transition hover:bg-stone-950/5 hover:text-stone-950"
          >
            Serviços
          </Link>
          <Link
            href="/#agendar"
            className="rounded-full px-3 py-2 font-medium text-stone-600 transition hover:bg-stone-950/5 hover:text-stone-950"
          >
            Agendar
          </Link>
        </nav>
      </div>
    </header>
  );
}
