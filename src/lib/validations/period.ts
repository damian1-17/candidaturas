import { z } from "zod";
import { guayaquilLocalToUtcIso, PERIOD_TIMEZONE } from "@/lib/period/utils";

export const periodConfigSchema = z
  .object({
    openDate: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha de apertura válida."),
    openTime: z
      .string()
      .trim()
      .regex(/^\d{2}:\d{2}$/, "Selecciona una hora de apertura válida."),
    closeDate: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha de cierre válida."),
    closeTime: z
      .string()
      .trim()
      .regex(/^\d{2}:\d{2}$/, "Selecciona una hora de cierre válida."),
    timezone: z.literal(PERIOD_TIMEZONE).default(PERIOD_TIMEZONE),
    isEnabled: z.boolean().default(true),
    note: z
      .string()
      .trim()
      .max(500, "La nota no puede exceder 500 caracteres.")
      .optional()
      .default(""),
  })
  .superRefine((data, ctx) => {
    const opensIso = guayaquilLocalToUtcIso(data.openDate, data.openTime);
    if (!opensIso) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["openDate"],
        message: "La fecha u hora de apertura no es válida.",
      });
      return;
    }

    const closesIso = guayaquilLocalToUtcIso(data.closeDate, data.closeTime);
    if (!closesIso) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["closeDate"],
        message: "La fecha u hora de cierre no es válida.",
      });
      return;
    }

    if (Date.parse(closesIso) <= Date.parse(opensIso)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["closeDate"],
        message:
          "La fecha y hora de cierre deben ser posteriores a la fecha y hora de apertura.",
      });
    }
  });

export const togglePeriodSchema = z.object({
  isEnabled: z.boolean(),
  note: z
    .string()
    .trim()
    .max(500, "La nota no puede exceder 500 caracteres.")
    .optional()
    .default(""),
});

export type PeriodConfigInput = z.infer<typeof periodConfigSchema>;
