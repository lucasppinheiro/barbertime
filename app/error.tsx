"use client";

export default function ErrorPage() {
  return (
    <div className="max-w-xl pt-4 sm:pt-8">
      <h1 className="text-4xl font-extrabold">
        A página não carregou
      </h1>
      <p className="mt-4">
        O servidor não respondeu. Sua reserva não foi alterada.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-6 h-12 rounded-md bg-marinho px-5 font-semibold text-white"
      >
        Carregar de novo
      </button>
    </div>
  );
}
