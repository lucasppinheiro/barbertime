"use client";

import { useState } from "react";

const statusOptions = [
  { value: "pendente", label: "Pendente" },
  { value: "confirmado", label: "Confirmado" },
  { value: "concluido", label: "Concluído" },
  { value: "cancelado", label: "Cancelado" },
];

const statusColors: Record<string, string> = {
  pendente: "bg-yellow-100 text-yellow-800",
  confirmado: "bg-blue-100 text-blue-800",
  concluido: "bg-green-100 text-green-800",
  cancelado: "bg-red-100 text-red-800",
};

export function StatusBadge({
  id,
  currentStatus,
}: {
  id: string;
  currentStatus: string;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);

  async function handleChange(newStatus: string) {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setStatus(newStatus);
      }
    } finally {
      setIsUpdating(false);
    }
  }

  const colors = statusColors[status] ?? "bg-zinc-100 text-zinc-800";

  return (
    <select
      value={status}
      disabled={isUpdating}
      onChange={(e) => handleChange(e.target.value)}
      className={`rounded-full px-2.5 py-1 text-xs font-semibold outline-none transition ${colors} cursor-pointer disabled:cursor-wait disabled:opacity-60`}
    >
      {statusOptions.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
