export type OrganizationType =
  | "rama_estudiantil"
  | "capitulo_tecnico"
  | "grupo_afinidad";

export type CandidacyStatus =
  | "recibida"
  | "en_revision"
  | "observada"
  | "aprobada"
  | "rechazada";

export type RequirementCode =
  | "req_utn_student"
  | "req_active_enrollment"
  | "req_academic_status"
  | "req_ieee_membership"
  | "req_candidacy_summary"
  | "req_seventh_semester_commitment"
  | "req_presidential_activity"
  | "req_presidential_org_knowledge"
  | "req_utn_general_organ_knowledge"
  | "decl_truthful_info"
  | "decl_meets_requirements"
  | "decl_data_privacy";

export type DocumentType =
  | "matricula_certificate"
  | "ieee_membership"
  | "candidacy_summary"
  | "commitment_letter"
  | "ieee_participation_evidence";

export const PROJECT_INFO = {
  title: "Candidaturas IEEE-UTN 2027",
  subtitle: "Proceso de elección de representantes estudiantiles",
  period: "2027",
  institution: "Universidad Técnica del Norte",
  branchName: "Rama Estudiantil IEEE-UTN",
  emailDomain: "@utn.edu.ec",
  contactEmail: "ieee@utn.edu.ec",
  contactLocation: "Campus Universitario UTN, Ibarra – Ecuador",
} as const;

export const ORGANIZATION_TYPES: ReadonlyArray<{
  value: OrganizationType;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    value: "rama_estudiantil",
    label: "Rama Estudiantil",
    shortLabel: "Rama Estudiantil",
    description: "Directiva principal de la Rama Estudiantil IEEE-UTN.",
  },
  {
    value: "capitulo_tecnico",
    label: "Capítulo Técnico",
    shortLabel: "Capítulo Técnico",
    description: "Capítulos técnicos especializados de IEEE en la UTN.",
  },
  {
    value: "grupo_afinidad",
    label: "Grupo de Afinidad",
    shortLabel: "Grupo de Afinidad",
    description: "Grupos de afinidad enfocados en comunidad e impacto.",
  },
] as const;

export const RAMA_NAME = "Rama Estudiantil IEEE-UTN";

export const TECHNICAL_CHAPTERS = [
  { value: "PES", label: "Power & Energy Society (PES)" },
  { value: "EMBS", label: "Engineering in Medicine and Biology Society (EMBS)" },
  { value: "ComSoc", label: "Communications Society (ComSoc)" },
  { value: "CS", label: "Computer Society (CS)" },
  { value: "GRSS", label: "Geoscience and Remote Sensing Society (GRSS)" },
] as const;

export const AFFINITY_GROUPS = [
  { value: "SIGHT", label: "SIGHT" },
  { value: "WIE", label: "Women in Engineering (WIE)" },
] as const;

export const RAMA_POSITIONS = [
  "Presidente",
  "Vicepresidente",
  "Secretario",
  "Tesorero",
  "Web Master",
  "Coordinador de Membresías",
] as const;

export const CHAPTER_AND_GROUP_POSITIONS = [
  "Presidente",
  "Vicepresidente",
  "Secretario",
  "Tesorero",
  "Web Master",
] as const;

export const ALL_POSITIONS = [
  "Presidente",
  "Vicepresidente",
  "Secretario",
  "Tesorero",
  "Web Master",
  "Coordinador de Membresías",
] as const;

export function getOrganizationsByType(type: OrganizationType) {
  if (type === "rama_estudiantil") {
    return [{ value: RAMA_NAME, label: RAMA_NAME }];
  }
  if (type === "capitulo_tecnico") {
    return [...TECHNICAL_CHAPTERS];
  }
  return [...AFFINITY_GROUPS];
}

export function getPositionsByType(type: OrganizationType): readonly string[] {
  if (type === "rama_estudiantil") {
    return RAMA_POSITIONS;
  }
  return CHAPTER_AND_GROUP_POSITIONS;
}

export function getOrganizationTypeLabel(type: OrganizationType): string {
  return (
    ORGANIZATION_TYPES.find((item) => item.value === type)?.label ?? type
  );
}

export function getOrganizationDisplayLabel(
  type: OrganizationType,
  orgValue: string
): string {
  if (type === "rama_estudiantil") return RAMA_NAME;
  const list = type === "capitulo_tecnico" ? TECHNICAL_CHAPTERS : AFFINITY_GROUPS;
  return list.find((item) => item.value === orgValue)?.label ?? orgValue;
}

export function isRamaEstudiantil(
  organizationType: string | undefined
): boolean {
  return organizationType === "rama_estudiantil";
}

export function isChapterOrGroupPresident(
  organizationType: string | undefined,
  position: string | undefined
): boolean {
  return (
    (organizationType === "capitulo_tecnico" ||
      organizationType === "grupo_afinidad") &&
    position === "Presidente"
  );
}

export function getRequiredMembershipMonths(
  organizationType: string | undefined
): number {
  return organizationType === "rama_estudiantil" ? 12 : 6;
}

export const LEADERSHIP_ROLE_OPTIONS = [
  { value: "lider", label: "Líder" },
  { value: "organizador", label: "Organizador" },
  { value: "coorganizador", label: "Coorganizador" },
] as const;

export type LeadershipRoleType =
  (typeof LEADERSHIP_ROLE_OPTIONS)[number]["value"];

export const INSTITUTIONAL_PARTICIPATION_ROLE_OPTIONS = [
  { value: "asistente", label: "Asistente" },
  { value: "apoyo_logistico", label: "Apoyo logístico" },
] as const;

export type InstitutionalParticipationRoleType =
  (typeof INSTITUTIONAL_PARTICIPATION_ROLE_OPTIONS)[number]["value"];

export type CandidacyExperienceType =
  | "leadership_organization"
  | "institutional_participation"
  | "institutional_representation";

export function getExperienceRoleLabel(role: string | null | undefined): string {
  if (!role) return "—";
  const all = [
    ...LEADERSHIP_ROLE_OPTIONS,
    ...INSTITUTIONAL_PARTICIPATION_ROLE_OPTIONS,
  ];
  return all.find((item) => item.value === role)?.label ?? role;
}

function getGuayaquilDateParts(date: Date): { y: number; m: number; d: number } {
  const formatted = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Guayaquil",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const part of formatted) map[part.type] = part.value;

  return {
    y: Number(map.year),
    m: Number(map.month),
    d: Number(map.day),
  };
}

export function getTodayGuayaquilDateString(): string {
  const { y, m, d } = getGuayaquilDateParts(new Date());
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/**
 * Calcula los meses completos de antigüedad de una membresía IEEE respecto
 * a una fecha de referencia (por defecto hoy en America/Guayaquil).
 */
export function calculateMembershipTenure(
  startDateStr: string | null | undefined,
  referenceDate: Date = new Date()
): {
  valid: boolean;
  isFuture: boolean;
  totalMonths: number;
  years: number;
  remainingMonths: number;
  formatted: string;
} {
  if (!startDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(startDateStr)) {
    return {
      valid: false,
      isFuture: false,
      totalMonths: 0,
      years: 0,
      remainingMonths: 0,
      formatted: "—",
    };
  }

  const [sy, sm, sd] = startDateStr.split("-").map(Number);
  const checkDate = new Date(Date.UTC(sy, sm - 1, sd));
  if (
    checkDate.getUTCFullYear() !== sy ||
    checkDate.getUTCMonth() !== sm - 1 ||
    checkDate.getUTCDate() !== sd
  ) {
    return {
      valid: false,
      isFuture: false,
      totalMonths: 0,
      years: 0,
      remainingMonths: 0,
      formatted: "—",
    };
  }

  const ref = getGuayaquilDateParts(referenceDate);

  if (
    sy > ref.y ||
    (sy === ref.y && sm > ref.m) ||
    (sy === ref.y && sm === ref.m && sd > ref.d)
  ) {
    return {
      valid: false,
      isFuture: true,
      totalMonths: 0,
      years: 0,
      remainingMonths: 0,
      formatted: "Fecha futura inválida",
    };
  }

  let totalMonths = (ref.y - sy) * 12 + (ref.m - sm);
  if (ref.d < sd) {
    totalMonths -= 1;
  }
  totalMonths = Math.max(0, totalMonths);

  const years = Math.floor(totalMonths / 12);
  const remainingMonths = totalMonths % 12;

  let formatted = "";
  if (years > 0) {
    formatted += `${years} ${years === 1 ? "año" : "años"}`;
    if (remainingMonths > 0) {
      formatted += ` y ${remainingMonths} ${remainingMonths === 1 ? "mes" : "meses"}`;
    }
  } else {
    formatted = `${totalMonths} ${totalMonths === 1 ? "mes" : "meses"}`;
  }

  return {
    valid: true,
    isFuture: false,
    totalMonths,
    years,
    remainingMonths,
    formatted,
  };
}

export function isSeventhSemester(semester: number | undefined): boolean {
  return semester === 7;
}

export const SEMESTERS = [
  { value: 1, label: "Primer semestre" },
  { value: 2, label: "Segundo semestre" },
  { value: 3, label: "Tercer semestre" },
  { value: 4, label: "Cuarto semestre" },
  { value: 5, label: "Quinto semestre" },
  { value: 6, label: "Sexto semestre" },
  { value: 7, label: "Séptimo semestre" },
] as const;

export const UTN_CAREERS = [
  // FECYT - Facultad de Educación, Ciencia y Tecnología
  "FECYT - Educación Básica",
  "FECYT - Educación Inicial",
  "FECYT - Pedagogía de las Ciencias Experimentales (Matemáticas y la Física)",
  "FECYT - Pedagogía de las Ciencias Experimentales (Química y Biología)",
  "FECYT - Pedagogía de la Actividad Física y Deporte",
  "FECYT - Pedagogía de las Artes y las Humanidades",
  "FECYT - Pedagogía de los Idiomas Nacionales y Extranjeros",
  "FECYT - Psicología Educativa",
  "FECYT - Psicología",
  "FECYT - Entrenamiento Deportivo",
  "FECYT - Comunicación",

  // FICA - Facultad de Ingeniería en Ciencias Aplicadas
  "FICA - Automotriz",
  "FICA - Mecatrónica",
  "FICA - Electricidad",
  "FICA - Industrial",
  "FICA - Telecomunicaciones",
  "FICA - Ciencia de Datos e Inteligencia Artificial",
  "FICA - Software",
  "FICA - Textiles",

  // FACAE - Facultad de Ciencias Administrativas y Económicas
  "FACAE - Administración de Empresas",
  "FACAE - Negocios Digitales",
  "FACAE - Contabilidad y Auditoría (Presencial y Semipresencial)",
  "FACAE - Gastronomía",
  "FACAE - Mercadotecnia",
  "FACAE - Derecho",
  "FACAE - Criminología y Ciencias Forenses",

  // FCCSS - Facultad de Ciencias de la Salud
  "FCCSS - Enfermería",
  "FCCSS - Fisioterapia",
  "FCCSS - Medicina",
  "FCCSS - Nutrición y Dietética",

  // FICAYA - Facultad de Ingeniería en Ciencias Agropecuarias y Ambientales
  "FICAYA - Agroindustria",
  "FICAYA - Agropecuaria",
  "FICAYA - Biotecnología",
  "FICAYA - Ingeniería Ambiental",
  "FICAYA - Ingeniería en Energías Renovables",
  "FICAYA - Medicina Veterinaria",

  // Otras opciones
  "Otra carrera de la UTN",
] as const;

export interface RequirementDefinition {
  code: RequirementCode;
  title: string;
  description: string;
}

export const GENERAL_REQUIREMENTS: ReadonlyArray<RequirementDefinition> = [
  {
    code: "req_utn_student",
    title: "Requisito 1. Ser estudiante UTN",
    description:
      "Pertenecer a la Universidad Técnica del Norte y mantener su condición de estudiante.",
  },
  {
    code: "req_active_enrollment",
    title: "Requisito 2. Matrícula vigente",
    description:
      "Estar legalmente matriculado durante el período académico correspondiente.",
  },
  {
    code: "req_academic_status",
    title: "Requisito 3. Situación académica",
    description:
      "No tener previsto culminar la totalidad de la malla curricular durante el período académico octubre 2026 – febrero 2027.",
  },
  {
    code: "req_ieee_membership",
    title: "Requisito 4. Membresía IEEE",
    description:
      "Contar con una membresía IEEE activa, debidamente renovada y vigente hasta el 31 de diciembre de 2027.",
  },
  {
    code: "req_candidacy_summary",
    title: "Requisito 5. Resumen de candidatura",
    description:
      "Presentar un documento que incluya su perfil académico, trayectoria, motivación para asumir el cargo y propuesta de trabajo.",
  },
] as const;

export const SEVENTH_SEMESTER_REQUIREMENT: RequirementDefinition = {
  code: "req_seventh_semester_commitment",
  title: "Compromiso de continuidad (Séptimo semestre)",
  description:
    "Me comprometo a garantizar mi disponibilidad y continuidad para cumplir las responsabilidades del cargo durante todo el período de gestión.",
};

export const UTN_DOCUMENTATION_KNOWLEDGE_POINTS: ReadonlyArray<string> = [
  "La estructura y organización del órgano general de la Universidad.",
  "Los principales procesos de gestión documental institucional.",
  "Los tipos de documentos utilizados en la gestión administrativa e institucional.",
  "Los procedimientos básicos para la elaboración, presentación, tramitación y archivo de documentación institucional.",
] as const;

export const RAMA_SPECIFIC_REQUIREMENTS: ReadonlyArray<RequirementDefinition> = [
  {
    code: "req_presidential_activity",
    title: "Requisito específico 1. Participación en actividades IEEE",
    description:
      "Confirmo que he participado como organizador, coorganizador o colaborador en al menos una actividad o evento interno de IEEE en la Universidad Técnica del Norte.",
  },
  {
    code: "req_presidential_org_knowledge",
    title: "Requisito específico 2. Conocimiento organizativo de IEEE",
    description:
      "Declaro que conozco la estructura organizativa de IEEE y las responsabilidades de la Rama Estudiantil, y que comprendo las funciones y compromisos que implica el desempeño del cargo al que me postulo.",
  },
  {
    code: "req_utn_general_organ_knowledge",
    title:
      "Requisito específico 3. Conocimiento del órgano general de la Universidad Técnica del Norte y su documentación",
    description:
      "Declaro que conozco la estructura organizativa del órgano general de la Universidad Técnica del Norte y los procedimientos básicos de gestión documental institucional necesarios para el desempeño de las responsabilidades del cargo al que me postulo.",
  },
] as const;

export const FINAL_DECLARATIONS: ReadonlyArray<{
  code: "decl_truthful_info" | "decl_meets_requirements" | "decl_data_privacy";
  label: string;
}> = [
  {
    code: "decl_truthful_info",
    label: "Declaro que la información proporcionada es verdadera y verificable.",
  },
  {
    code: "decl_meets_requirements",
    label:
      "Confirmo que cumplo con los requisitos establecidos para el proceso electoral.",
  },
  {
    code: "decl_data_privacy",
    label:
      "Autorizo el tratamiento de mis datos personales para la gestión de este proceso, conforme a la política de privacidad correspondiente.",
  },
] as const;

export const REQUIREMENT_LABELS: Record<RequirementCode, string> = {
  req_utn_student: "Ser estudiante UTN",
  req_active_enrollment: "Matrícula vigente",
  req_academic_status:
    "Situación académica (no culminar malla en octubre 2026 – febrero 2027)",
  req_ieee_membership: "Membresía IEEE vigente hasta el 31 de diciembre de 2027",
  req_candidacy_summary: "Resumen de candidatura y propuesta de trabajo",
  req_seventh_semester_commitment:
    "Compromiso de disponibilidad y continuidad (séptimo semestre)",
  req_presidential_activity:
    "Participación como organizador, coorganizador o colaborador en actividades IEEE UTN",
  req_presidential_org_knowledge:
    "Conocimiento de la estructura organizativa de IEEE y responsabilidades de la Rama Estudiantil",
  req_utn_general_organ_knowledge:
    "Conocimiento del órgano general de la UTN y gestión documental institucional",
  decl_truthful_info: "Declaración de veracidad de la información",
  decl_meets_requirements: "Declaración de cumplimiento de requisitos",
  decl_data_privacy: "Autorización de tratamiento de datos personales",
};

export interface DocumentDefinition {
  type: DocumentType;
  numberLabel: string;
  title: string;
  description: string;
  conditionalBadge?: string;
}

export const DOCUMENT_DEFINITIONS: Record<DocumentType, DocumentDefinition> = {
  matricula_certificate: {
    type: "matricula_certificate",
    numberLabel: "Documento 1",
    title: "Certificado de matrícula vigente",
    description:
      "Acredita que el estudiante se encuentra legalmente matriculado en la Universidad Técnica del Norte.",
  },
  ieee_membership: {
    type: "ieee_membership",
    numberLabel: "Documento 2",
    title: "Comprobante de membresía IEEE",
    description:
      "Debe demostrar que la membresía se encuentra vigente hasta el 31 de diciembre de 2027.",
  },
  candidacy_summary: {
    type: "candidacy_summary",
    numberLabel: "Documento 3",
    title: "Resumen de candidatura y propuesta de trabajo",
    description:
      "Debe incluir perfil académico, trayectoria, motivación para asumir el cargo y propuesta de trabajo.",
  },
  commitment_letter: {
    type: "commitment_letter",
    numberLabel: "Documento 4",
    title: "Carta de compromiso",
    description:
      "Debe estar firmada por el candidato y garantizar su disponibilidad y continuidad durante el período de gestión.",
    conditionalBadge: "Exclusivo de séptimo semestre",
  },
  ieee_participation_evidence: {
    type: "ieee_participation_evidence",
    numberLabel: "Documento 5",
    title: "Evidencia de participación en actividades IEEE",
    description:
      "Debe demostrar participación como organizador, coorganizador o colaborador en al menos una actividad o evento interno de IEEE en la UTN.",
    conditionalBadge: "Exclusivo de Rama Estudiantil",
  },
};

export function getRequiredDocumentTypes(
  semester: number,
  organizationType: OrganizationType,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _position?: string
): DocumentType[] {
  const docs: DocumentType[] = [
    "matricula_certificate",
    "ieee_membership",
    "candidacy_summary",
  ];
  if (isSeventhSemester(semester)) {
    docs.push("commitment_letter");
  }
  if (isRamaEstudiantil(organizationType)) {
    docs.push("ieee_participation_evidence");
  }
  return docs;
}

export const STATUS_CONFIG: Record<
  CandidacyStatus,
  {
    label: string;
    description: string;
    badgeClass: string;
    dotClass: string;
    requiresObservation: boolean;
  }
> = {
  recibida: {
    label: "Recibida",
    description: "Pendiente de revisión por la comisión electoral.",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    dotClass: "bg-sky-600",
    requiresObservation: false,
  },
  en_revision: {
    label: "En revisión",
    description: "La documentación está siendo verificada.",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
    dotClass: "bg-indigo-600",
    requiresObservation: false,
  },
  observada: {
    label: "Observada",
    description: "Se registraron observaciones por atender.",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
    requiresObservation: true,
  },
  aprobada: {
    label: "Aprobada",
    description: "La candidatura cumple con los requisitos verificados.",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dotClass: "bg-emerald-600",
    requiresObservation: false,
  },
  rechazada: {
    label: "Rechazada",
    description: "La candidatura no fue habilitada.",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    dotClass: "bg-rose-600",
    requiresObservation: true,
  },
};

export const ALL_STATUSES: ReadonlyArray<CandidacyStatus> = [
  "recibida",
  "en_revision",
  "observada",
  "aprobada",
  "rechazada",
] as const;
