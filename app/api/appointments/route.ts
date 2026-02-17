import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const appointments = await prisma.appointment.findMany({
    orderBy: { appointmentAt: "asc" },
    take: 50,
  });

  return NextResponse.json(appointments);
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    customerName?: string;
    customerPhone?: string;
    service?: string;
    appointmentAt?: string;
    notes?: string;
  };

  const customerName = body.customerName?.trim();
  const customerPhone = body.customerPhone?.trim();
  const service = body.service?.trim();
  const appointmentAt = body.appointmentAt;
  const notes = body.notes?.trim() || null;

  if (!customerName || !customerPhone || !service || !appointmentAt) {
    return NextResponse.json(
      { error: "Preencha todos os campos obrigatórios." },
      { status: 400 },
    );
  }

  const parsedDate = new Date(appointmentAt);

  if (Number.isNaN(parsedDate.getTime())) {
    return NextResponse.json(
      { error: "Data/hora de agendamento inválida." },
      { status: 400 },
    );
  }

  const appointment = await prisma.appointment.create({
    data: {
      customerName,
      customerPhone,
      service,
      appointmentAt: parsedDate,
      notes,
    },
  });

  return NextResponse.json(appointment, { status: 201 });
}
