import type { Availability } from "@/lib/schedule";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Devolve só os intervalos ocupados, sem nada que identifique quem reservou.
export async function GET() {
  const now = Date.now();

  try {
    const appointments = await prisma.appointment.findMany({
      select: { endsAt: true, startsAt: true },
      where: { canceledAt: null, endsAt: { gt: new Date(now) } },
    });

    return Response.json(
      {
        now,
        busy: appointments.map(({ startsAt, endsAt }) => [
          startsAt.getTime(),
          endsAt.getTime(),
        ]),
      } satisfies Availability,
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Falha ao consultar a agenda", error);
    return Response.json(
      { error: "Não foi possível carregar os horários." },
      { status: 503 },
    );
  }
}
