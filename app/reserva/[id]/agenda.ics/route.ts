import { getReservation } from "@/lib/reservation";
import { getService } from "@/lib/services";

const toIcsDate = (date: Date) =>
  date.toISOString().replace(/[-:]|\.\d{3}/g, "");

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const reservation = await getReservation(id);
  if (!reservation || reservation.canceledAt) {
    return new Response("Reserva não encontrada.", { status: 404 });
  }

  const event = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BarberTime//PT-BR",
    "BEGIN:VEVENT",
    `UID:${id}@barbertime`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(reservation.startsAt)}`,
    `DTEND:${toIcsDate(reservation.endsAt)}`,
    `SUMMARY:${getService(reservation.service)?.name} na BarberTime`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  return new Response(event, {
    headers: {
      "Content-Disposition": 'attachment; filename="barbertime.ics"',
      "Content-Type": "text/calendar; charset=utf-8",
    },
  });
}
