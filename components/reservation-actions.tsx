"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const buttonClass =
  "inline-flex h-12 items-center justify-center rounded-md px-5 font-semibold";

export function ReservationActions({ id }: { id: string }) {
  const router = useRouter();
  const [isCopied, setIsCopied] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [error, setError] = useState("");

  async function cancel() {
    setIsCanceling(true);
    setError("");

    try {
      const response = await fetch(`/api/appointments/${id}`, {
        method: "DELETE",
        signal: AbortSignal.timeout(15_000),
      });
      if (response.ok) {
        router.refresh();
        return;
      }
      const body = (await response.json()) as { error: string };
      setError(body.error);
    } catch {
      setError("Não foi possível cancelar agora. Tente de novo.");
    }
    setIsCanceling(false);
  }

  return (
    <div className="mt-6">
      <p>
        Guarde este link: é por ele que você consulta ou cancela a reserva.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(window.location.href);
            setIsCopied(true);
          }}
          className={`${buttonClass} min-w-36 bg-marinho text-white hover:bg-marinho-forte`}
        >
          <span aria-live="polite">{isCopied ? "Link copiado" : "Copiar link"}</span>
        </button>
        <a
          href={`/reserva/${id}/agenda.ics`}
          className={`${buttonClass} border-2 border-marinho text-marinho hover:bg-papel`}
        >
          Salvar no calendário
        </a>
      </div>

      <div className="mt-8 border-t border-linha pt-6" aria-busy={isCanceling}>
        {isAsking ? (
          <>
            <p className="font-semibold">Cancelar esta reserva?</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                autoFocus
                onClick={cancel}
                disabled={isCanceling}
                className={`${buttonClass} bg-vermelho text-white hover:bg-vermelho/90`}
              >
                {isCanceling ? "Cancelando…" : "Sim, cancelar"}
              </button>
              <button
                type="button"
                onClick={() => setIsAsking(false)}
                disabled={isCanceling}
                className={`${buttonClass} border-2 border-marinho text-marinho hover:bg-papel`}
              >
                Manter reserva
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setIsAsking(true)}
            className="font-semibold text-vermelho underline underline-offset-4"
          >
            Cancelar reserva
          </button>
        )}
        <p role="alert" className={error && "mt-3 font-semibold text-vermelho"}>
          {error}
        </p>
      </div>
    </div>
  );
}
