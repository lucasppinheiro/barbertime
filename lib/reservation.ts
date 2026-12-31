import { cache } from "react";
import { prisma } from "@/lib/prisma";

export const getReservation = cache((id: string) =>
  prisma.appointment.findUnique({
    select: {
      canceledAt: true,
      customerName: true,
      endsAt: true,
      service: true,
      startsAt: true,
    },
    where: { id },
  }),
);
