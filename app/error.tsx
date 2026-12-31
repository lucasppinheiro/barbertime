"use client";

export default function ErrorPage() {
  return (
    <div className="pt-4 sm:pt-8">
      <h1 className="text-3xl font-extrabold sm:text-4xl">
        A página não carregou
      </h1>
      <p className="mt-4">
        O servidor não respondeu. Sua reserva não foi alterada.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-6 h-12 rounded-xl bg-azul px-5 font-semibold text-white"
      >
        Carregar de novo
      </button>
    </div>
  );
}
