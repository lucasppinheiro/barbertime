import { ZodError, z } from "zod";
import {
  isPhoneValid,
  normalizePhone,
  parseAppointmentInput,
} from "@/lib/appointments";
import { getServiceById } from "@/lib/services";

const nameMessage = "Informe um nome com pelo menos 3 caracteres.";
const serviceMessage = "Escolha um serviço válido.";
const slotMessage = "Selecione um horário válido.";

export const createAppointmentSchema = z
  .object({
    appointmentAt: z.string().trim().min(1, slotMessage),
    customerName: z.string().trim().min(3, nameMessage),
    customerPhone: z
      .string()
      .trim()
      .min(1, "Informe um telefone para contato."),
    notes: z
      .string()
      .trim()
      .max(280, "Use no máximo 280 caracteres nas observações.")
      .optional()
      .default(""),
    serviceId: z.string().trim().min(1, serviceMessage),
  })
  .superRefine((value, context) => {
    if (!getServiceById(value.serviceId)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: serviceMessage,
        path: ["serviceId"],
      });
    }

    if (!isPhoneValid(value.customerPhone)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Informe um telefone válido com DDD.",
        path: ["customerPhone"],
      });
    }

    if (!parseAppointmentInput(value.appointmentAt)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: slotMessage,
        path: ["appointmentAt"],
      });
    }
  })
  .transform((value) => ({
    appointmentAt: value.appointmentAt,
    customerName: value.customerName,
    customerPhone: normalizePhone(value.customerPhone),
    notes: value.notes || undefined,
    serviceId: value.serviceId,
  }));

export type CreateAppointmentInput = z.output<typeof createAppointmentSchema>;

export function getFirstSchemaError(error: ZodError) {
  return error.issues[0]?.message ?? "Confira os dados enviados.";
}

export function getFieldErrors(error: ZodError) {
  const fieldErrors: Record<string, string> = {};

  for (const issue of error.issues) {
    const fieldName = String(issue.path[0] ?? "");

    if (fieldName && !fieldErrors[fieldName]) {
      fieldErrors[fieldName] = issue.message;
    }
  }

  return fieldErrors;
}
