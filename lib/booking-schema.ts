import { z } from "zod";
import { isPhoneValid, onlyDigits } from "@/lib/format";
import { getService } from "@/lib/services";

export const bookingSchema = z.object({
  id: z.uuid("Reserva inválida."),
  serviceId: z
    .string()
    .refine((id) => getService(id), "Escolha um serviço válido."),
  start: z.iso.datetime("Escolha um horário válido."),
  customerName: z
    .string("Informe seu nome.")
    .trim()
    .min(2, "Informe seu nome.")
    .max(80, "Use um nome com até 80 caracteres."),
  customerPhone: z
    .string("Informe um telefone com DDD.")
    .max(20, "Informe um telefone com DDD.")
    .refine(isPhoneValid, "Informe um telefone com DDD.")
    .transform(onlyDigits),
  notes: z
    .string()
    .trim()
    .max(280, "Use até 280 caracteres na observação.")
    .optional(),
});
