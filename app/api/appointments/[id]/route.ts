import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const now = new Date();

  try {
    const { count } = await prisma.appointment.updateMany({
      data: { canceledAt: now },
      where: { id, canceledAt: null, startsAt: { gt: now } },
    });
    if (count > 0) return new Response(null, { status: 204 });

    const appointment = await prisma.appointment.findUnique({
      select: { canceledAt: true },
      where: { id },
    });

    if (!appointment) {
      return Response.json(
        { error: "Reserva não encontrada." },
        { status: 404 },
      );
    }
    if (appointment.canceledAt) return new Response(null, { status: 204 });

    return Response.json(
      { error: "O atendimento já começou e não pode mais ser cancelado." },
      { status: 409 },
    );
  } catch (error) {
    console.error("Falha ao cancelar a reserva", error);
    return Response.json(
      { error: "Não foi possível cancelar agora. Tente de novo." },
      { status: 503 },
    );
  }
}
