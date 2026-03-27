import { NextResponse } from "next/server";
import {
  getDateBounds,
  getScheduleViolationMessage,
  isSlotAvailable,
  parseAppointmentInput,
} from "@/lib/appointments";
import {
  createAppointmentSchema,
  getFirstSchemaError,
} from "@/lib/appointment-schemas";
import { prisma } from "@/lib/prisma";
import { getServiceById } from "@/lib/services";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Não foi possível ler os dados enviados." },
      { status: 400 },
    );
  }

  const record =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};
  const parsedBody = createAppointmentSchema.safeParse({
    appointmentAt: String(record.appointmentAt ?? ""),
    customerName: String(record.customerName ?? ""),
    customerPhone: String(record.customerPhone ?? ""),
    notes: typeof record.notes === "string" ? record.notes : "",
    serviceId: String(record.serviceId ?? record.service ?? ""),
  });

  if (!parsedBody.success) {
    return NextResponse.json(
      { error: getFirstSchemaError(parsedBody.error) },
      { status: 400 },
    );
  }

  const service = getServiceById(parsedBody.data.serviceId);
  const parsedDate = parseAppointmentInput(parsedBody.data.appointmentAt);

  if (!service || !parsedDate) {
    return NextResponse.json(
      { error: "Selecione um horário válido." },
      { status: 400 },
    );
  }

  const scheduleViolation = getScheduleViolationMessage(
    parsedDate.date,
    service.durationMinutes,
  );

  if (scheduleViolation) {
    return NextResponse.json({ error: scheduleViolation }, { status: 400 });
  }

  const dateBounds = getDateBounds(parsedBody.data.appointmentAt.slice(0, 10));

  if (!dateBounds) {
    return NextResponse.json(
      { error: "Selecione um horário válido." },
      { status: 400 },
    );
  }

  const existingAppointments = await prisma.appointment.findMany({
    orderBy: { appointmentAt: "asc" },
    where: {
      appointmentAt: {
        gte: dateBounds.start,
        lte: dateBounds.end,
      },
      status: {
        not: "cancelado",
      },
    },
  });

  if (!isSlotAvailable(parsedDate.date, parsedBody.data.serviceId, existingAppointments)) {
    return NextResponse.json(
      { error: "Esse horário acabou de ser reservado. Escolha outro slot." },
      { status: 409 },
    );
  }

  const appointment = await prisma.appointment.create({
    data: {
      appointmentAt: parsedDate.date,
      customerName: parsedBody.data.customerName,
      customerPhone: parsedBody.data.customerPhone,
      notes: parsedBody.data.notes ?? null,
      service: parsedBody.data.serviceId,
    },
  });

  return NextResponse.json(appointment, { status: 201 });
}
