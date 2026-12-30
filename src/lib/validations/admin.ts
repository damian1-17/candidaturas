import { z } from "zod";
import { STATUS_CONFIG } from "@/config/candidacy";

export const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Ingresa un correo electrónico válido."),
  password: z
    .string()
    .min(6, "Ingresa tu contraseña (mínimo 6 caracteres)."),
});

export const candidacyStatusSchema = z.enum([
  "recibida",
  "en_revision",
  "observada",
  "aprobada",
  "rechazada",
]);

export const updateStatusSchema = z
  .object({
    candidacyId: z.string().uuid("Identificador de candidatura inválido."),
    newStatus: candidacyStatusSchema,
    observation: z.string().trim().max(1500, "La observación es demasiado larga.").optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (STATUS_CONFIG[data.newStatus].requiresObservation) {
      if (!data.observation || data.observation.trim().length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["observation"],
          message:
            data.newStatus === "observada"
              ? "Debes describir la observación (mínimo 5 caracteres)."
              : "Debes indicar el motivo del rechazo (mínimo 5 caracteres).",
        });
      }
    }
  });

export const toggleDocumentVerifiedSchema = z.object({
  documentId: z.string().uuid("Identificador de documento inválido."),
  verified: z.boolean(),
});

export const deleteCandidacySchema = z.object({
  candidacyId: z.string().uuid("Identificador de candidatura inválido."),
  reason: z
    .string()
    .trim()
    .min(5, "Debes indicar un motivo de eliminación (mínimo 5 caracteres).")
    .max(1000, "El motivo no puede exceder 1000 caracteres."),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
export type DeleteCandidacyInput = z.infer<typeof deleteCandidacySchema>;
