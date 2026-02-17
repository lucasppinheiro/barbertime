"use client";

import { useState } from "react";

const months = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const hours = Array.from({ length: 12 }, (_, i) => i + 9);
const minutes = ["00", "15", "30", "45"];

function getDaysInMonth(month: number, year: number) {
  return new Date(year, month + 1, 0).getDate();
}

export function DateTimePicker({
  name,
  required,
}: {
  name: string;
  required?: boolean;
}) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const years = [currentYear, currentYear + 1];

  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(now.getMonth());
  const [day, setDay] = useState(now.getDate());
  const [hour, setHour] = useState(10);
  const [minute, setMinute] = useState("00");

  const daysCount = getDaysInMonth(month, year);
  const days = Array.from({ length: daysCount }, (_, i) => i + 1);

  const isoValue = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${minute}`;

  const inputClass =
    "h-11 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

  return (
    <div className="grid gap-3">
      <input type="hidden" name={name} value={isoValue} />

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-500">Dia</label>
          <select
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
            required={required}
            className={inputClass}
          >
            {days.map((d) => (
              <option key={d} value={d}>
                {String(d).padStart(2, "0")}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-500">Mês</label>
          <select
            value={month}
            onChange={(e) => {
              const newMonth = Number(e.target.value);
              setMonth(newMonth);
              const maxDay = getDaysInMonth(newMonth, year);
              if (day > maxDay) setDay(maxDay);
            }}
            className={inputClass}
          >
            {months.map((m, i) => (
              <option key={m} value={i}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-500">Ano</label>
          <select
            value={year}
            onChange={(e) => {
              const newYear = Number(e.target.value);
              setYear(newYear);
              const maxDay = getDaysInMonth(month, newYear);
              if (day > maxDay) setDay(maxDay);
            }}
            className={inputClass}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-500">Hora</label>
          <select
            value={hour}
            onChange={(e) => setHour(Number(e.target.value))}
            className={inputClass}
          >
            {hours.map((h) => (
              <option key={h} value={h}>
                {String(h).padStart(2, "0")}h
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-500">Minuto</label>
          <select
            value={minute}
            onChange={(e) => setMinute(e.target.value)}
            className={inputClass}
          >
            {minutes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
