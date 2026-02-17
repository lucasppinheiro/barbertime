import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const body = (await request.json()) as { status?: string };
  const status = body.status?.trim();

  const allowed = ["pendente", "confirmado", "concluido", "cancelado"];

  if (!status || !allowed.includes(status)) {
    return NextResponse.json(
      { error: "Status inválido. Use: " + allowed.join(", ") },
      { status: 400 },
    );
  }

  const appointment = await prisma.appointment.update({
    where: { id },
    data: { status },
  });

  return NextResponse.json(appointment);
}
