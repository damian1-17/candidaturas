import { z } from "zod";
import {
  calculateMembershipTenure,
  getOrganizationsByType,
  getPositionsByType,
  getRequiredDocumentTypes,
  getRequiredMembershipMonths,
  isChapterOrGroupPresident,
  isRamaEstudiantil,
  isSeventhSemester,
  type DocumentType,
  type OrganizationType,
} from "@/config/candidacy";
import {
  isValidEcuadorianCedula,
  isValidEcuadorianPhone,
} from "./ecuador-id";
import {
  hasAllowedPhotoExtension,
  isAllowedPhotoMimeType,
} from "@/lib/utils/image";

export const organizationTypeSchema = z.enum([
  "rama_estudiantil",
  "capitulo_tecnico",
  "grupo_afinidad",
]);

export const documentTypeSchema = z.enum([
  "matricula_certificate",
  "ieee_membership",
  "candidacy_summary",
  "commitment_letter",
  "ieee_participation_evidence",
]);

export const personalInfoSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "Ingresa tus nombres (mínimo 2 caracteres).")
    .max(80, "Los nombres no pueden exceder 80 caracteres.")
    .regex(
      /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/,
      "Los nombres solo deben contener letras y espacios."
    ),
  lastName: z
    .string()
    .trim()
    .min(2, "Ingresa tus apellidos (mínimo 2 caracteres).")
    .max(80, "Los apellidos no pueden exceder 80 caracteres.")
    .regex(
      /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/,
      "Los apellidos solo deben contener letras y espacios."
    ),
  identificationNumber: z
    .string()
    .trim()
    .refine(isValidEcuadorianCedula, "Ingresa un número de cédula ecuatoriana válido (10 dígitos)."),
  institutionalEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Ingresa un correo electrónico válido.")
    .refine(
      (value) => value.endsWith("@utn.edu.ec"),
      "Debes utilizar tu correo electrónico institucional (@utn.edu.ec)."
    ),
  phone: z
    .string()
    .trim()
    .refine(
      isValidEcuadorianPhone,
      "Ingresa un número telefónico ecuatoriano válido (ej. 0991234567)."
    ),
  career: z
    .string()
    .trim()
    .min(3, "Selecciona o ingresa tu carrera universitaria.")
    .max(120, "El nombre de la carrera es demasiado largo."),
  semester: z.coerce
    .number({ invalid_type_error: "Selecciona el semestre que cursas." })
    .int("El semestre debe ser un número entero.")
    .min(1, "Selecciona un semestre válido.")
    .max(10, "Selecciona un semestre válido."),
});

export const generalRequirementsSchema = z.object({
  req_utn_student: z.boolean().refine((v) => v === true, {
    message: "Debes confirmar que eres estudiante de la UTN.",
  }),
  req_active_enrollment: z.boolean().refine((v) => v === true, {
    message: "Debes confirmar que tienes matrícula vigente.",
  }),
  req_academic_status: z.boolean().refine((v) => v === true, {
    message: "Debes confirmar tu situación académica.",
  }),
  req_ieee_membership: z.boolean().refine((v) => v === true, {
    message: "Debes confirmar que tu membresía IEEE está vigente hasta el 31/12/2027.",
  }),
  req_candidacy_summary: z.boolean().refine((v) => v === true, {
    message: "Debes confirmar que presentarás el resumen de candidatura.",
  }),
  req_seventh_semester_commitment: z.boolean().optional().default(false),
});

export const presidentialExperienceSchema = z.object({
  activityName: z
    .string()
    .trim()
    .min(3, "Indica el nombre de la actividad o evento.")
    .max(160, "El nombre del evento no puede exceder 160 caracteres."),
  participationRole: z
    .string()
    .trim()
    .min(2, "Indica el rol desempeñado.")
    .max(100, "El rol no puede exceder 100 caracteres."),
  participationYear: z.coerce
    .number({ invalid_type_error: "Ingresa el año de participación." })
    .int("El año debe ser un número entero.")
    .min(2015, "El año debe ser 2015 o posterior.")
    .max(2027, "El año no puede ser posterior a 2027."),
  description: z
    .string()
    .trim()
    .min(10, "Describe brevemente tu participación (mínimo 10 caracteres).")
    .max(1000, "La descripción no puede exceder 1000 caracteres."),
});

export const leadershipExperienceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Indica el nombre del proyecto, evento o actividad.")
    .max(180, "El nombre no puede exceder 180 caracteres."),
  organizationName: z
    .string()
    .trim()
    .min(2, "Indica la institución, club académico u organización responsable.")
    .max(180, "El nombre de la organización es demasiado largo."),
  roleType: z.enum(["lider", "organizador", "coorganizador"], {
    errorMap: () => ({
      message: "Selecciona el tipo de participación (líder, organizador o coorganizador).",
    }),
  }),
  year: z.coerce
    .number({ invalid_type_error: "Ingresa el año de realización." })
    .int("El año debe ser un número entero.")
    .min(2015, "El año debe ser 2015 o posterior.")
    .max(2027, "El año no puede ser posterior a 2027."),
  description: z
    .string()
    .trim()
    .min(10, "Describe brevemente las responsabilidades desempeñadas (mínimo 10 caracteres).")
    .max(1000, "La descripción no puede exceder 1000 caracteres."),
});

export const institutionalParticipationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Indica el nombre del evento o actividad institucional.")
    .max(180, "El nombre del evento es demasiado largo."),
  roleType: z.enum(["asistente", "apoyo_logistico"], {
    errorMap: () => ({
      message: "Selecciona el tipo de participación (asistente o apoyo logístico).",
    }),
  }),
  year: z.coerce
    .number({ invalid_type_error: "Ingresa el año de participación." })
    .int("El año debe ser un número entero.")
    .min(2015, "El año debe ser 2015 o posterior.")
    .max(2027, "El año no puede ser posterior a 2027."),
  description: z
    .string()
    .trim()
    .min(10, "Describe brevemente tu participación (mínimo 10 caracteres).")
    .max(1000, "La descripción no puede exceder 1000 caracteres."),
});

export const institutionalRepresentationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Indica el nombre del cargo o función desempeñada.")
    .max(180, "El nombre del cargo o función es demasiado largo."),
  organizationName: z
    .string()
    .trim()
    .min(2, "Indica el organismo, capítulo, grupo de afinidad o instancia de IEEE.")
    .max(180, "El nombre del organismo es demasiado largo."),
  periodText: z
    .string()
    .trim()
    .min(4, "Indica el año o período de desempeño (ej. 2025 o 2025–2026).")
    .max(60, "El período no puede exceder 60 caracteres."),
  description: z
    .string()
    .trim()
    .min(10, "Describe brevemente las responsabilidades asumidas (mínimo 10 caracteres).")
    .max(1000, "La descripción no puede exceder 1000 caracteres."),
});

export const candidacySelectionSchema = z
  .object({
    organizationType: organizationTypeSchema,
    organization: z.string().trim().min(1, "Selecciona el organismo."),
    position: z.string().trim().min(1, "Selecciona el cargo."),
    ieeeMembershipStartDate: z
      .string()
      .trim()
      .min(1, "Ingresa la fecha de inicio de tu membresía IEEE."),
    req_presidential_activity: z.boolean().optional().default(false),
    req_presidential_org_knowledge: z.boolean().optional().default(false),
    req_utn_general_organ_knowledge: z.boolean().optional().default(false),
    presidentialExperience: z
      .object({
        activityName: z.string().optional().default(""),
        participationRole: z.string().optional().default(""),
        participationYear: z.union([z.number(), z.string()]).optional(),
        description: z.string().optional().default(""),
      })
      .optional(),
    leadershipExperience: z
      .object({
        title: z.string().optional().default(""),
        organizationName: z.string().optional().default(""),
        roleType: z.string().optional().default(""),
        year: z.union([z.number(), z.string()]).optional(),
        description: z.string().optional().default(""),
      })
      .optional(),
    institutionalParticipation: z
      .object({
        title: z.string().optional().default(""),
        roleType: z.string().optional().default(""),
        year: z.union([z.number(), z.string()]).optional(),
        description: z.string().optional().default(""),
      })
      .optional(),
    institutionalRepresentation: z
      .object({
        title: z.string().optional().default(""),
        organizationName: z.string().optional().default(""),
        periodText: z.string().optional().default(""),
        description: z.string().optional().default(""),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    const allowedOrgs = getOrganizationsByType(data.organizationType).map(
      (o) => o.value
    );
    if (!allowedOrgs.includes(data.organization)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["organization"],
        message: "El organismo seleccionado no corresponde a la categoría.",
      });
    }

    const allowedPositions = getPositionsByType(data.organizationType);
    if (!allowedPositions.includes(data.position)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["position"],
        message: "El cargo seleccionado no está disponible para este organismo.",
      });
    }

    // Validación de antigüedad mínima en IEEE (12 meses Rama / 6 meses Capítulos y Grupos)
    const tenure = calculateMembershipTenure(data.ieeeMembershipStartDate);
    const minMonths = getRequiredMembershipMonths(data.organizationType);
    if (!tenure.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ieeeMembershipStartDate"],
        message: tenure.isFuture
          ? "La fecha de inicio de membresía IEEE no puede ser una fecha futura."
          : "Ingresa una fecha de inicio de membresía IEEE válida.",
      });
    } else if (tenure.totalMonths < minMonths) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ieeeMembershipStartDate"],
        message: `Para postularte a este cargo se requiere una antigüedad mínima de ${minMonths} meses en IEEE. Tu antigüedad calculada es de ${tenure.formatted}.`,
      });
    }

    // Caso A: Rama Estudiantil (todos los cargos)
    if (isRamaEstudiantil(data.organizationType)) {
      if (!data.req_presidential_activity) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["req_presidential_activity"],
          message:
            "Debes confirmar tu participación en al menos una actividad interna de IEEE en la UTN.",
        });
      }
      if (!data.req_presidential_org_knowledge) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["req_presidential_org_knowledge"],
          message:
            "Debes aceptar la declaración de conocimiento organizativo de IEEE y las responsabilidades de la Rama Estudiantil.",
        });
      }
      if (!data.req_utn_general_organ_knowledge) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["req_utn_general_organ_knowledge"],
          message:
            "Debes aceptar la declaración de conocimiento del órgano general de la UTN y su gestión documental institucional.",
        });
      }

      const expResult = presidentialExperienceSchema.safeParse(
        data.presidentialExperience ?? {}
      );
      if (!expResult.success) {
        for (const issue of expResult.error.issues) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["presidentialExperience", ...issue.path],
            message: issue.message,
          });
        }
      }

      const leadershipResult = leadershipExperienceSchema.safeParse(
        data.leadershipExperience ?? {}
      );
      if (!leadershipResult.success) {
        for (const issue of leadershipResult.error.issues) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["leadershipExperience", ...issue.path],
            message: issue.message,
          });
        }
      }
    }

    // Casos B y C: Presidencias de Capítulos Técnicos y Grupos de Afinidad
    if (isChapterOrGroupPresident(data.organizationType, data.position)) {
      const partResult = institutionalParticipationSchema.safeParse(
        data.institutionalParticipation ?? {}
      );
      if (!partResult.success) {
        for (const issue of partResult.error.issues) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["institutionalParticipation", ...issue.path],
            message: issue.message,
          });
        }
      }

      const repResult = institutionalRepresentationSchema.safeParse(
        data.institutionalRepresentation ?? {}
      );
      if (!repResult.success) {
        for (const issue of repResult.error.issues) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["institutionalRepresentation", ...issue.path],
            message: issue.message,
          });
        }
      }
    }
  });

export const finalDeclarationsSchema = z.object({
  decl_truthful_info: z.boolean().refine((v) => v === true, {
    message: "Debes declarar que la información proporcionada es verdadera.",
  }),
  decl_meets_requirements: z.boolean().refine((v) => v === true, {
    message: "Debes confirmar que cumples con los requisitos establecidos.",
  }),
  decl_data_privacy: z.boolean().refine((v) => v === true, {
    message: "Debes autorizar el tratamiento de tus datos personales.",
  }),
});

export const fileMetadataSchema = z.object({
  documentType: documentTypeSchema,
  fileName: z
    .string()
    .trim()
    .min(1, "Nombre de archivo requerido.")
    .max(200, "Nombre de archivo demasiado largo.")
    .refine(
      (name) => name.toLowerCase().endsWith(".pdf"),
      "Solo se admiten archivos con extensión .pdf."
    ),
  mimeType: z
    .string()
    .refine((type) => type === "application/pdf", "El archivo debe ser formato PDF."),
  size: z
    .number()
    .int()
    .positive("El archivo PDF está vacío o es inválido."),
});

export const fullCandidacyPayloadSchema = z
  .object({
    personalInfo: personalInfoSchema,
    generalRequirements: generalRequirementsSchema,
    candidacy: candidacySelectionSchema,
    finalDeclarations: finalDeclarationsSchema,
  })
  .superRefine((data, ctx) => {
    if (
      isSeventhSemester(data.personalInfo.semester) &&
      !data.generalRequirements.req_seventh_semester_commitment
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["generalRequirements", "req_seventh_semester_commitment"],
        message:
          "Por cursar séptimo semestre, debes aceptar el compromiso de continuidad.",
      });
    }
  });

export const photoMetadataSchema = z.object({
  fileName: z
    .string()
    .trim()
    .min(1, "Selecciona una fotografía.")
    .max(200, "Nombre de archivo demasiado largo.")
    .refine(
      hasAllowedPhotoExtension,
      "Solo se admiten fotografías en formato JPG, JPEG, PNG o WEBP."
    ),
  mimeType: z
    .string()
    .refine(
      isAllowedPhotoMimeType,
      "El formato de la fotografía debe ser JPG, JPEG, PNG o WEBP."
    ),
  size: z
    .number()
    .int()
    .positive("La fotografía seleccionada está vacía o es inválida.")
    .max(
      5 * 1024 * 1024,
      "La fotografía supera el tamaño máximo permitido (5 MB)."
    ),
});

export const prepareSubmissionSchema = fullCandidacyPayloadSchema.and(
  z.object({
    idempotencyKey: z.string().uuid("Identificador de solicitud inválido."),
    photo: photoMetadataSchema,
    files: z.array(fileMetadataSchema).min(3, "Faltan documentos obligatorios."),
  })
);

export const finalizeSubmissionSchema = fullCandidacyPayloadSchema.and(
  z.object({
    idempotencyKey: z.string().uuid("Identificador de solicitud inválido."),
    uploadToken: z.string().min(20, "Token de carga inválido."),
  })
);

export function validateRequiredFileList(params: {
  semester: number;
  organizationType: OrganizationType;
  position: string;
  files: Array<{ documentType: DocumentType; size: number; fileName: string }>;
  maxSizeBytes: number;
}): { ok: true } | { ok: false; message: string; missing: DocumentType[] } {
  const required = getRequiredDocumentTypes(
    params.semester,
    params.organizationType,
    params.position
  );
  const providedSet = new Set<DocumentType>();

  for (const file of params.files) {
    if (!required.includes(file.documentType)) {
      return {
        ok: false,
        message: `El documento "${file.documentType}" no aplica para esta candidatura.`,
        missing: [],
      };
    }
    if (providedSet.has(file.documentType)) {
      return {
        ok: false,
        message: "Se detectaron documentos duplicados en la solicitud.",
        missing: [],
      };
    }
    if (file.size > params.maxSizeBytes) {
      return {
        ok: false,
        message: `El archivo "${file.fileName}" supera el tamaño máximo permitido (${Math.round(params.maxSizeBytes / (1024 * 1024))} MB).`,
        missing: [],
      };
    }
    providedSet.add(file.documentType);
  }

  const missing = required.filter((docType) => !providedSet.has(docType));
  if (missing.length > 0) {
    return {
      ok: false,
      message: "Faltan documentos obligatorios por adjuntar.",
      missing,
    };
  }

  return { ok: true };
}

export type PersonalInfoInput = z.infer<typeof personalInfoSchema>;
export type GeneralRequirementsInput = z.infer<typeof generalRequirementsSchema>;
export type CandidacySelectionInput = z.infer<typeof candidacySelectionSchema>;
export type FinalDeclarationsInput = z.infer<typeof finalDeclarationsSchema>;
export type FullCandidacyPayload = z.infer<typeof fullCandidacyPayloadSchema>;
