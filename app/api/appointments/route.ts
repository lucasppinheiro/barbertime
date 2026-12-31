import { createHmac } from "node:crypto";
import { Prisma } from "@prisma/client";
import { bookingSchema } from "@/lib/booking-schema";
import { prisma } from "@/lib/prisma";
import { DAY, isOffered } from "@/lib/schedule";
import { getService } from "@/lib/services";

const BOOKING_LOCK = 1;
const MAX_BOOKINGS_PER_HOUR = 5;
const HOUR = 60 * 60_000;

// Código do PostgreSQL para a restrição que impede horários sobrepostos.
const EXCLUSION_VIOLATION = "23P01";

function isOverlapError(error: unknown) {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false;

  const adapterError = error.meta?.driverAdapterError as
    | { cause?: { originalCode?: string } }
    | undefined;

  return adapterError?.cause?.originalCode === EXCLUSION_VIOLATION;
}

function fail(status: number, error: string, headers?: HeadersInit) {
  return Response.json({ error }, { status, headers });
}

function hashClient(request: Request) {
  // A Vercel sobrescreve este cabeçalho, então quem chama não consegue forjá-lo.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "";

  return createHmac("sha256", process.env.RATE_LIMIT_SECRET!)
    .update(ip)
    .digest("hex");
}

export async function POST(request: Request) {
  const parsed = bookingSchema.safeParse(
    await request.json().catch(() => null),
  );

  if (!parsed.success) {
    return fail(400, parsed.error.issues[0].message);
  }

  const { id, serviceId, customerName, customerPhone, notes } = parsed.data;
  const { durationMinutes } = getService(serviceId)!;
  const start = Date.parse(parsed.data.start);
  const now = Date.now();

  if (!isOffered(start, durationMinutes, now)) {
    return fail(409, "Esse horário não está mais disponível. Escolha outro.");
  }

  try {
    const clientHash = hashClient(request);

    const isLimited = await prisma.$transaction(async (tx) => {
      // Uma gravação por vez. Sem a fila, reservas simultâneas podem esperar
      // umas pelas outras, e o PostgreSQL derruba uma delas (deadlock). Ela
      // também impede que uma rajada de pedidos passe pelo limite por hora.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(${BOOKING_LOCK})`;

      // O mesmo id é o mesmo envio repetido, por exemplo depois de a conexão cair.
      if (await tx.appointment.findUnique({ where: { id } })) return false;

      // Nome e telefone não ficam guardados depois do atendimento.
      await tx.appointment.deleteMany({
        where: { endsAt: { lt: new Date(now - DAY) } },
      });

      const recent = await tx.appointment.count({
        where: { clientHash, createdAt: { gt: new Date(now - HOUR) } },
      });
      if (recent >= MAX_BOOKINGS_PER_HOUR) return true;

      await tx.appointment.create({
        data: {
          id,
          service: serviceId,
          startsAt: new Date(start),
          endsAt: new Date(start + durationMinutes * 60_000),
          customerName,
          customerPhone,
          notes: notes || null,
          clientHash,
          createdAt: new Date(now),
        },
      });
      return false;
    });

    if (isLimited) {
      return fail(429, "Muitas reservas seguidas. Tente de novo em uma hora.", {
        "Retry-After": "3600",
      });
    }

    return Response.json({ id }, { status: 201 });
  } catch (error) {
    if (isOverlapError(error)) {
      return fail(409, "Esse horário acabou de ser reservado. Escolha outro.");
    }

    console.error("Falha ao gravar a reserva", error);
    return fail(503, "Não foi possível reservar agora. Tente de novo.");
  }
}
