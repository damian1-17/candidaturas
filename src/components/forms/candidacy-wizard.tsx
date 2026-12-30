"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  FileCheck2,
  Loader2,
  Send,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StepIndicator } from "./step-indicator";
import { DocumentUploadCard } from "./document-upload-card";
import { PhotoUpload } from "./photo-upload";
import { StepTransition } from "@/components/ui/motion";
import {
  calculateMembershipTenure,
  DOCUMENT_DEFINITIONS,
  FINAL_DECLARATIONS,
  GENERAL_REQUIREMENTS,
  getOrganizationDisplayLabel,
  getOrganizationsByType,
  getOrganizationTypeLabel,
  getPositionsByType,
  getRequiredDocumentTypes,
  getRequiredMembershipMonths,
  getTodayGuayaquilDateString,
  INSTITUTIONAL_PARTICIPATION_ROLE_OPTIONS,
  isChapterOrGroupPresident,
  isRamaEstudiantil,
  isSeventhSemester,
  LEADERSHIP_ROLE_OPTIONS,
  ORGANIZATION_TYPES,
  RAMA_NAME,
  RAMA_SPECIFIC_REQUIREMENTS,
  SEMESTERS,
  SEVENTH_SEMESTER_REQUIREMENT,
  UTN_CAREERS,
  UTN_DOCUMENTATION_KNOWLEDGE_POINTS,
  type DocumentType,
  type OrganizationType,
} from "@/config/candidacy";
import {
  candidacySelectionSchema,
  finalDeclarationsSchema,
  generalRequirementsSchema,
  personalInfoSchema,
} from "@/lib/validations/candidacy";
import { formatFileSize } from "@/lib/utils/format";
import { hasPdfExtension } from "@/lib/utils/pdf";

export const CONFIRMATION_STORAGE_KEY = "ieee_utn_2027_confirmation";

interface FormState {
  firstName: string;
  lastName: string;
  identificationNumber: string;
  institutionalEmail: string;
  phone: string;
  career: string;
  semester: number | undefined;
  req_utn_student: boolean;
  req_active_enrollment: boolean;
  req_academic_status: boolean;
  req_ieee_membership: boolean;
  req_candidacy_summary: boolean;
  req_seventh_semester_commitment: boolean;
  organizationType: OrganizationType | "";
  organization: string;
  position: string;
  ieeeMembershipStartDate: string;
  req_presidential_activity: boolean;
  req_presidential_org_knowledge: boolean;
  req_utn_general_organ_knowledge: boolean;
  activityName: string;
  participationRole: string;
  participationYear: string;
  description: string;
  leadershipTitle: string;
  leadershipOrg: string;
  leadershipRoleType: string;
  leadershipYear: string;
  leadershipDescription: string;
  instPartTitle: string;
  instPartRoleType: string;
  instPartYear: string;
  instPartDescription: string;
  instRepTitle: string;
  instRepOrg: string;
  instRepPeriod: string;
  instRepDescription: string;
  decl_truthful_info: boolean;
  decl_meets_requirements: boolean;
  decl_data_privacy: boolean;
}

const INITIAL_STATE: FormState = {
  firstName: "",
  lastName: "",
  identificationNumber: "",
  institutionalEmail: "",
  phone: "",
  career: "",
  semester: undefined,
  req_utn_student: false,
  req_active_enrollment: false,
  req_academic_status: false,
  req_ieee_membership: false,
  req_candidacy_summary: false,
  req_seventh_semester_commitment: false,
  organizationType: "",
  organization: "",
  position: "",
  ieeeMembershipStartDate: "",
  req_presidential_activity: false,
  req_presidential_org_knowledge: false,
  req_utn_general_organ_knowledge: false,
  activityName: "",
  participationRole: "",
  participationYear: "",
  description: "",
  leadershipTitle: "",
  leadershipOrg: "",
  leadershipRoleType: "",
  leadershipYear: "",
  leadershipDescription: "",
  instPartTitle: "",
  instPartRoleType: "",
  instPartYear: "",
  instPartDescription: "",
  instRepTitle: "",
  instRepOrg: "",
  instRepPeriod: "",
  instRepDescription: "",
  decl_truthful_info: false,
  decl_meets_requirements: false,
  decl_data_privacy: false,
};

export function CandidacyWizard({
  isConfigured,
  maxSizeMb,
}: {
  isConfigured: boolean;
  maxSizeMb: number;
}) {
  const router = useRouter();
  const idempotencyKeyRef = useRef<string>(crypto.randomUUID());

  const [step, setStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Partial<Record<DocumentType, File>>>({});
  const [fileErrors, setFileErrors] = useState<
    Partial<Record<DocumentType, string>>
  >({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitProgress, setSubmitProgress] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const photoPreviewRef = useRef<string | null>(null);
  useEffect(() => {
    photoPreviewRef.current = photoPreviewUrl;
  }, [photoPreviewUrl]);
  useEffect(() => {
    return () => {
      if (photoPreviewRef.current) {
        URL.revokeObjectURL(photoPreviewRef.current);
      }
    };
  }, []);

  const maxSizeBytes = maxSizeMb * 1024 * 1024;
  const seventhSemester = isSeventhSemester(form.semester);
  const isRama = isRamaEstudiantil(form.organizationType || undefined);
  const isSubPresident = isChapterOrGroupPresident(
    form.organizationType || undefined,
    form.position || undefined
  );
  const requiredMembershipMonths = getRequiredMembershipMonths(
    form.organizationType || undefined
  );
  const membershipTenure = useMemo(
    () => calculateMembershipTenure(form.ieeeMembershipStartDate),
    [form.ieeeMembershipStartDate]
  );

  const availableOrganizations = useMemo(() => {
    if (!form.organizationType) return [];
    return getOrganizationsByType(form.organizationType);
  }, [form.organizationType]);

  const availablePositions = useMemo(() => {
    if (!form.organizationType) return [];
    return getPositionsByType(form.organizationType);
  }, [form.organizationType]);

  const requiredDocs = useMemo<DocumentType[]>(() => {
    if (!form.semester || !form.organizationType || !form.position) {
      return ["matricula_certificate", "ieee_membership", "candidacy_summary"];
    }
    return getRequiredDocumentTypes(
      form.semester,
      form.organizationType,
      form.position
    );
  }, [form.semester, form.organizationType, form.position]);

  const missingDocs = useMemo(
    () => requiredDocs.filter((docType) => !files[docType]),
    [requiredDocs, files]
  );

  const allDeclarationsAccepted =
    form.decl_truthful_info &&
    form.decl_meets_requirements &&
    form.decl_data_privacy;

  const canSubmit =
    isConfigured &&
    !submitting &&
    !photoProcessing &&
    Boolean(photoFile) &&
    missingDocs.length === 0 &&
    allDeclarationsAccepted;

  const updateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setSubmitError(null);
  };

  const handleSemesterChange = (value: string) => {
    const sem = Number(value);
    setForm((prev) => ({
      ...prev,
      semester: sem,
      req_seventh_semester_commitment:
        sem === 7 ? prev.req_seventh_semester_commitment : false,
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.semester;
      delete next.req_seventh_semester_commitment;
      return next;
    });
  };

  const handleOrganizationTypeChange = (value: OrganizationType) => {
    const leavingRama = value !== "rama_estudiantil";
    setForm((prev) => ({
      ...prev,
      organizationType: value,
      organization: value === "rama_estudiantil" ? RAMA_NAME : "",
      position: "",
      // Al cambiar de categoría limpiar requisitos exclusivos de Presidencia de Capítulo/Grupo
      instPartTitle: "",
      instPartRoleType: "",
      instPartYear: "",
      instPartDescription: "",
      instRepTitle: "",
      instRepOrg: "",
      instRepPeriod: "",
      instRepDescription: "",
      ...(leavingRama
        ? {
            req_presidential_activity: false,
            req_presidential_org_knowledge: false,
            req_utn_general_organ_knowledge: false,
            activityName: "",
            participationRole: "",
            participationYear: "",
            description: "",
            leadershipTitle: "",
            leadershipOrg: "",
            leadershipRoleType: "",
            leadershipYear: "",
            leadershipDescription: "",
          }
        : {}),
    }));
    if (leavingRama) {
      setFiles((prev) => {
        if (!prev.ieee_participation_evidence) return prev;
        const next = { ...prev };
        delete next.ieee_participation_evidence;
        return next;
      });
      setFileErrors((prev) => {
        if (!prev.ieee_participation_evidence) return prev;
        const next = { ...prev };
        delete next.ieee_participation_evidence;
        return next;
      });
    }
    setErrors((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) {
        if (
          k.startsWith("organization") ||
          k === "position" ||
          k === "ieeeMembershipStartDate" ||
          k.startsWith("req_presidential") ||
          k === "req_utn_general_organ_knowledge" ||
          k.startsWith("presidentialExperience.") ||
          k.startsWith("leadershipExperience.") ||
          k.startsWith("institutionalParticipation.") ||
          k.startsWith("institutionalRepresentation.")
        ) {
          delete next[k];
        }
      }
      return next;
    });
  };

  const handleOrganizationChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      organization: value,
      position: "",
      instPartTitle: "",
      instPartRoleType: "",
      instPartYear: "",
      instPartDescription: "",
      instRepTitle: "",
      instRepOrg: "",
      instRepPeriod: "",
      instRepDescription: "",
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.organization;
      delete next.position;
      return next;
    });
  };

  const handlePositionChange = (value: string) => {
    const willBeSubPresident = isChapterOrGroupPresident(
      form.organizationType || undefined,
      value
    );
    setForm((prev) => ({
      ...prev,
      position: value,
      ...(willBeSubPresident
        ? {}
        : {
            instPartTitle: "",
            instPartRoleType: "",
            instPartYear: "",
            instPartDescription: "",
            instRepTitle: "",
            instRepOrg: "",
            instRepPeriod: "",
            instRepDescription: "",
          }),
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.position;
      for (const k of Object.keys(next)) {
        if (
          k.startsWith("institutionalParticipation.") ||
          k.startsWith("institutionalRepresentation.")
        ) {
          delete next[k];
        }
      }
      return next;
    });
  };

  const handleFileSelect = (docType: DocumentType, file: File) => {
    if (!hasPdfExtension(file.name) || file.type !== "application/pdf") {
      setFileErrors((prev) => ({
        ...prev,
        [docType]: "Solo se permiten archivos en formato PDF (.pdf).",
      }));
      toast.error("Formato inválido", {
        description: "Selecciona un archivo PDF válido.",
      });
      return;
    }

    if (file.size <= 0) {
      setFileErrors((prev) => ({
        ...prev,
        [docType]: "El archivo seleccionado está vacío.",
      }));
      return;
    }

    if (file.size > maxSizeBytes) {
      setFileErrors((prev) => ({
        ...prev,
        [docType]: `El archivo supera el límite máximo permitido de ${maxSizeMb} MB.`,
      }));
      toast.error("Archivo demasiado grande", {
        description: `El tamaño máximo permitido es ${maxSizeMb} MB.`,
      });
      return;
    }

    setFiles((prev) => ({ ...prev, [docType]: file }));
    setFileErrors((prev) => {
      const next = { ...prev };
      delete next[docType];
      return next;
    });
    toast.success("Documento cargado", {
      description: `${file.name} (${formatFileSize(file.size)})`,
    });
  };

  const handlePhotoSelect = (file: File, nextPreviewUrl: string) => {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(file);
    setPhotoPreviewUrl(nextPreviewUrl);
    setPhotoError(null);
    setSubmitError(null);
  };

  const handlePhotoRemove = () => {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setPhotoError(null);
  };

  const handleFileRemove = (docType: DocumentType) => {
    setFiles((prev) => {
      const next = { ...prev };
      delete next[docType];
      return next;
    });
  };

  const markStepComplete = (stepNum: number) => {
    setCompletedSteps((prev) =>
      prev.includes(stepNum) ? prev : [...prev, stepNum]
    );
  };

  const validateStep1 = () => {
    const result = personalInfoSchema.safeParse({
      firstName: form.firstName,
      lastName: form.lastName,
      identificationNumber: form.identificationNumber,
      institutionalEmail: form.institutionalEmail,
      phone: form.phone,
      career: form.career,
      semester: form.semester,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      toast.error("Revisa tu información personal", {
        description: result.error.issues[0]?.message,
      });
      return false;
    }

    if (!photoFile) {
      setPhotoError("Debes cargar tu fotografía personal para continuar.");
      toast.error("Fotografía obligatoria", {
        description: "Selecciona una fotografía tipo retrato en formato JPG, JPEG, PNG o WEBP.",
      });
      return false;
    }

    setPhotoError(null);
    setErrors({});
    return true;
  };

  const validateStep2 = () => {
    const result = generalRequirementsSchema.safeParse({
      req_utn_student: form.req_utn_student,
      req_active_enrollment: form.req_active_enrollment,
      req_academic_status: form.req_academic_status,
      req_ieee_membership: form.req_ieee_membership,
      req_candidacy_summary: form.req_candidacy_summary,
      req_seventh_semester_commitment: form.req_seventh_semester_commitment,
    });

    const fieldErrors: Record<string, string> = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
    }

    if (seventhSemester && !form.req_seventh_semester_commitment) {
      fieldErrors.req_seventh_semester_commitment =
        "Por cursar séptimo semestre, debes aceptar el compromiso de continuidad.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      toast.error("Confirma todos los requisitos obligatorios", {
        description: Object.values(fieldErrors)[0],
      });
      return false;
    }

    setErrors({});
    return true;
  };

  const validateStep3 = () => {
    const result = candidacySelectionSchema.safeParse({
      organizationType: form.organizationType,
      organization: form.organization,
      position: form.position,
      ieeeMembershipStartDate: form.ieeeMembershipStartDate,
      req_presidential_activity: form.req_presidential_activity,
      req_presidential_org_knowledge: form.req_presidential_org_knowledge,
      req_utn_general_organ_knowledge: form.req_utn_general_organ_knowledge,
      presidentialExperience: {
        activityName: form.activityName,
        participationRole: form.participationRole,
        participationYear: form.participationYear
          ? Number(form.participationYear)
          : undefined,
        description: form.description,
      },
      leadershipExperience: {
        title: form.leadershipTitle,
        organizationName: form.leadershipOrg,
        roleType: form.leadershipRoleType,
        year: form.leadershipYear ? Number(form.leadershipYear) : undefined,
        description: form.leadershipDescription,
      },
      institutionalParticipation: {
        title: form.instPartTitle,
        roleType: form.instPartRoleType,
        year: form.instPartYear ? Number(form.instPartYear) : undefined,
        description: form.instPartDescription,
      },
      institutionalRepresentation: {
        title: form.instRepTitle,
        organizationName: form.instRepOrg,
        periodText: form.instRepPeriod,
        description: form.instRepDescription,
      },
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join(".");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      toast.error("Completa los datos de la candidatura", {
        description: result.error.issues[0]?.message,
      });
      return false;
    }

    setErrors({});
    return true;
  };

  const validateStep4 = () => {
    const nextFileErrors: Partial<Record<DocumentType, string>> = {};
    for (const docType of requiredDocs) {
      if (!files[docType]) {
        nextFileErrors[docType] = "Este documento es obligatorio.";
      }
    }

    if (Object.keys(nextFileErrors).length > 0) {
      setFileErrors(nextFileErrors);
      toast.error("Documentación incompleta", {
        description: `Faltan ${Object.keys(nextFileErrors).length} documento(s) obligatorio(s).`,
      });
      return false;
    }

    setFileErrors({});
    return true;
  };

  const handleNext = async () => {
    setSubmitError(null);

    if (step === 1) {
      if (!validateStep1()) return;

      if (isConfigured) {
        setCheckingDuplicate(true);
        try {
          const res = await fetch("/api/candidaturas/check-duplicate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              identificationNumber: form.identificationNumber.trim(),
              institutionalEmail: form.institutionalEmail.trim().toLowerCase(),
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as {
              checked?: boolean;
              exists?: boolean;
            };
            if (data.checked && data.exists) {
              const msg =
                "Ya existe una candidatura registrada asociada a esta cédula o correo institucional. Cada estudiante puede registrar una sola candidatura.";
              setSubmitError(msg);
              toast.error("Candidatura duplicada", { description: msg });
              return;
            }
          }
        } catch {
          // La validación autoritativa se vuelve a ejecutar al enviar
        } finally {
          setCheckingDuplicate(false);
        }
      }

      markStepComplete(1);
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (step === 2) {
      if (!validateStep2()) return;
      markStepComplete(2);
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (step === 3) {
      if (!validateStep3()) return;
      markStepComplete(3);
      setStep(4);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (step === 4) {
      if (!validateStep4()) return;
      markStepComplete(4);
      setStep(5);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const buildPayload = () => ({
    idempotencyKey: idempotencyKeyRef.current,
    personalInfo: {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      identificationNumber: form.identificationNumber.trim(),
      institutionalEmail: form.institutionalEmail.trim().toLowerCase(),
      phone: form.phone.trim(),
      career: form.career.trim(),
      semester: form.semester!,
    },
    generalRequirements: {
      req_utn_student: form.req_utn_student,
      req_active_enrollment: form.req_active_enrollment,
      req_academic_status: form.req_academic_status,
      req_ieee_membership: form.req_ieee_membership,
      req_candidacy_summary: form.req_candidacy_summary,
      req_seventh_semester_commitment: seventhSemester
        ? form.req_seventh_semester_commitment
        : false,
    },
    candidacy: {
      organizationType: form.organizationType as OrganizationType,
      organization: form.organization,
      position: form.position,
      ieeeMembershipStartDate: form.ieeeMembershipStartDate,
      req_presidential_activity: isRama
        ? form.req_presidential_activity
        : false,
      req_presidential_org_knowledge: isRama
        ? form.req_presidential_org_knowledge
        : false,
      req_utn_general_organ_knowledge: isRama
        ? form.req_utn_general_organ_knowledge
        : false,
      presidentialExperience: isRama
        ? {
            activityName: form.activityName.trim(),
            participationRole: form.participationRole.trim(),
            participationYear: Number(form.participationYear),
            description: form.description.trim(),
          }
        : undefined,
      leadershipExperience: isRama
        ? {
            title: form.leadershipTitle.trim(),
            organizationName: form.leadershipOrg.trim(),
            roleType: form.leadershipRoleType,
            year: Number(form.leadershipYear),
            description: form.leadershipDescription.trim(),
          }
        : undefined,
      institutionalParticipation: isSubPresident
        ? {
            title: form.instPartTitle.trim(),
            roleType: form.instPartRoleType,
            year: Number(form.instPartYear),
            description: form.instPartDescription.trim(),
          }
        : undefined,
      institutionalRepresentation: isSubPresident
        ? {
            title: form.instRepTitle.trim(),
            organizationName: form.instRepOrg.trim(),
            periodText: form.instRepPeriod.trim(),
            description: form.instRepDescription.trim(),
          }
        : undefined,
    },
    finalDeclarations: {
      decl_truthful_info: form.decl_truthful_info,
      decl_meets_requirements: form.decl_meets_requirements,
      decl_data_privacy: form.decl_data_privacy,
    },
  });

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitError(null);

    if (
      !validateStep1() ||
      !validateStep2() ||
      !validateStep3() ||
      !validateStep4()
    ) {
      return;
    }

    const declResult = finalDeclarationsSchema.safeParse({
      decl_truthful_info: form.decl_truthful_info,
      decl_meets_requirements: form.decl_meets_requirements,
      decl_data_privacy: form.decl_data_privacy,
    });

    if (!declResult.success) {
      toast.error("Acepta las declaraciones finales", {
        description: declResult.error.issues[0]?.message,
      });
      return;
    }

    if (!isConfigured) {
      setSubmitError(
        "El servicio de base de datos Supabase aún no está configurado. Contacta al administrador o configura las variables de entorno."
      );
      return;
    }

    setSubmitting(true);
    setSubmitProgress("Validando información y preparando carga segura...");

    try {
      const payload = buildPayload();
      const fileMetas = requiredDocs.map((docType) => {
        const file = files[docType]!;
        return {
          documentType: docType,
          fileName: file.name,
          mimeType: file.type,
          size: file.size,
        };
      });

      if (!photoFile) {
        throw new Error("Debes cargar tu fotografía personal antes de enviar.");
      }

      const prepRes = await fetch("/api/candidaturas/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          photo: {
            fileName: photoFile.name,
            mimeType: photoFile.type,
            size: photoFile.size,
          },
          files: fileMetas,
        }),
      });

      const prepData = (await prepRes.json()) as {
        alreadySubmitted?: boolean;
        confirmation?: {
          candidacyId: string;
          uniqueCode: string;
          candidateName: string;
          organization: string;
          position: string;
          submittedAt: string;
        };
        uploadToken?: string;
        photoUpload?: {
          storagePath: string;
          signedUrl: string;
          mimeType: string;
        };
        uploads?: Array<{
          documentType: DocumentType;
          signedUrl: string;
        }>;
        error?: string;
      };

      if (!prepRes.ok) {
        throw new Error(
          prepData.error ?? "No se pudo validar tu candidatura."
        );
      }

      if (prepData.alreadySubmitted && prepData.confirmation) {
        sessionStorage.setItem(
          CONFIRMATION_STORAGE_KEY,
          JSON.stringify(prepData.confirmation)
        );
        router.push("/confirmacion");
        return;
      }

      if (
        !prepData.uploadToken ||
        !prepData.uploads?.length ||
        !prepData.photoUpload?.signedUrl
      ) {
        throw new Error("Respuesta inválida al preparar la carga documental.");
      }

      // 1. Subir fotografía del postulante al bucket privado
      setSubmitProgress("Subiendo fotografía del postulante...");
      const photoUploadRes = await fetch(prepData.photoUpload.signedUrl, {
        method: "PUT",
        headers: {
          "Content-Type": prepData.photoUpload.mimeType || photoFile.type,
          "x-upsert": "true",
        },
        body: photoFile,
      });

      if (!photoUploadRes.ok) {
        throw new Error(
          "No se pudo cargar tu fotografía. Verifica tu conexión e intenta nuevamente."
        );
      }

      // 2. Subir documentos PDF al bucket privado
      for (let i = 0; i < prepData.uploads.length; i++) {
        const upload = prepData.uploads[i];
        const file = files[upload.documentType]!;
        setSubmitProgress(
          `Subiendo documento ${i + 1} de ${prepData.uploads.length}: ${DOCUMENT_DEFINITIONS[upload.documentType].title}...`
        );

        const uploadRes = await fetch(upload.signedUrl, {
          method: "PUT",
          headers: {
            "Content-Type": "application/pdf",
            "x-upsert": "true",
          },
          body: file,
        });

        if (!uploadRes.ok) {
          throw new Error(
            `No se pudo cargar "${file.name}". Verifica tu conexión e intenta nuevamente.`
          );
        }
      }

      setSubmitProgress("Verificando documentos y registrando candidatura...");

      const finalRes = await fetch("/api/candidaturas/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          uploadToken: prepData.uploadToken,
        }),
      });

      const finalData = (await finalRes.json()) as {
        confirmation?: {
          candidacyId: string;
          uniqueCode: string;
          candidateName: string;
          organization: string;
          position: string;
          submittedAt: string;
        };
        error?: string;
      };

      if (!finalRes.ok || !finalData.confirmation) {
        throw new Error(
          finalData.error ?? "No se pudo completar el registro de la candidatura."
        );
      }

      sessionStorage.setItem(
        CONFIRMATION_STORAGE_KEY,
        JSON.stringify(finalData.confirmation)
      );
      toast.success("Candidatura registrada correctamente");
      router.push("/confirmacion");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Ocurrió un error al enviar tu candidatura.";
      setSubmitError(message);
      toast.error("No se pudo enviar la candidatura", { description: message });
    } finally {
      setSubmitting(false);
      setSubmitProgress("");
    }
  };

  return (
    <div className="space-y-6">
      {!isConfigured && (
        <Alert variant="warning" className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div className="space-y-1">
            <p className="font-semibold">
              Configuración de Supabase pendiente
            </p>
            <p className="text-xs leading-relaxed sm:text-sm">
              Puedes recorrer y probar las validaciones del formulario, pero el
              envío real permanecerá deshabilitado hasta configurar{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 text-xs">
                NEXT_PUBLIC_SUPABASE_URL
              </code>
              ,{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 text-xs">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              y{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 text-xs">
                SUPABASE_SERVICE_ROLE_KEY
              </code>{" "}
              en <code className="rounded bg-amber-100 px-1 py-0.5 text-xs">.env.local</code>{" "}
              o en Vercel.
            </p>
          </div>
        </Alert>
      )}

      <Card className="bg-white">
        <CardContent className="p-4 sm:p-6">
          <StepIndicator
            currentStep={step}
            completedSteps={completedSteps}
            onStepClick={(target) => {
              if (!submitting) {
                setSubmitError(null);
                setStep(target);
              }
            }}
          />
        </CardContent>
      </Card>

      {submitError && (
        <Alert variant="destructive" className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
          <span>{submitError}</span>
        </Alert>
      )}

      {/* Transición animada entre pasos */}
      <StepTransition stepKey={step}>
      {/* PASO 1: INFORMACIÓN PERSONAL */}
      {step === 1 && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Paso 1. Información personal</CardTitle>
            <CardDescription>
              Todos los campos son obligatorios. Debes utilizar tu correo
              electrónico institucional (@utn.edu.ec).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">Nombres *</Label>
                <Input
                  id="firstName"
                  value={form.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                  placeholder="Ej. Juan Carlos"
                  autoComplete="given-name"
                />
                {errors.firstName && (
                  <p className="text-xs font-medium text-rose-700">
                    {errors.firstName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">Apellidos *</Label>
                <Input
                  id="lastName"
                  value={form.lastName}
                  onChange={(e) => updateField("lastName", e.target.value)}
                  placeholder="Ej. Pérez Gómez"
                  autoComplete="family-name"
                />
                {errors.lastName && (
                  <p className="text-xs font-medium text-rose-700">
                    {errors.lastName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="identificationNumber">
                  Número de cédula *
                </Label>
                <Input
                  id="identificationNumber"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.identificationNumber}
                  onChange={(e) =>
                    updateField(
                      "identificationNumber",
                      e.target.value.replace(/\D/g, "")
                    )
                  }
                  placeholder="1001234567"
                />
                {errors.identificationNumber && (
                  <p className="text-xs font-medium text-rose-700">
                    {errors.identificationNumber}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="institutionalEmail">
                  Correo electrónico institucional *
                </Label>
                <Input
                  id="institutionalEmail"
                  type="email"
                  value={form.institutionalEmail}
                  onChange={(e) =>
                    updateField("institutionalEmail", e.target.value)
                  }
                  placeholder="usuario@utn.edu.ec"
                  autoComplete="email"
                />
                {errors.institutionalEmail && (
                  <p className="text-xs font-medium text-rose-700">
                    {errors.institutionalEmail}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Número de teléfono *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="0991234567"
                  autoComplete="tel"
                />
                {errors.phone && (
                  <p className="text-xs font-medium text-rose-700">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="semester">Semestre que cursa actualmente *</Label>
                <Select
                  value={form.semester ? String(form.semester) : ""}
                  onValueChange={handleSemesterChange}
                >
                  <SelectTrigger id="semester">
                    <SelectValue placeholder="Selecciona tu semestre" />
                  </SelectTrigger>
                  <SelectContent>
                    {SEMESTERS.map((s) => (
                      <SelectItem key={s.value} value={String(s.value)}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.semester && (
                  <p className="text-xs font-medium text-rose-700">
                    {errors.semester}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="career">Carrera universitaria *</Label>
              <Select
                value={form.career}
                onValueChange={(value) => updateField("career", value)}
              >
                <SelectTrigger id="career">
                  <SelectValue placeholder="Selecciona tu carrera" />
                </SelectTrigger>
                <SelectContent>
                  {UTN_CAREERS.map((career) => (
                    <SelectItem key={career} value={career}>
                      {career}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.career && (
                <p className="text-xs font-medium text-rose-700">
                  {errors.career}
                </p>
              )}
            </div>

            {seventhSemester && (
              <Alert variant="info" className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                <span>
                  Has seleccionado <strong>séptimo semestre</strong>. En los
                  siguientes pasos se solicitará un compromiso de continuidad y
                  una carta de compromiso firmada en PDF.
                </span>
              </Alert>
            )}

            <div className="border-t border-slate-200 pt-6">
              <PhotoUpload
                file={photoFile}
                previewUrl={photoPreviewUrl}
                maxSizeMb={5}
                error={photoError ?? undefined}
                disabled={submitting || checkingDuplicate}
                onSelect={handlePhotoSelect}
                onRemove={handlePhotoRemove}
                onProcessingChange={setPhotoProcessing}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* PASO 2: VERIFICACIÓN DE REQUISITOS GENERALES */}
      {step === 2 && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Paso 2. Verificación de requisitos generales</CardTitle>
            <CardDescription>
              Declara el cumplimiento de cada uno de los requisitos oficiales
              para poder continuar con tu postulación.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {GENERAL_REQUIREMENTS.map((req) => {
              const checked = form[req.code as keyof FormState] === true;
              const errorMsg = errors[req.code];
              return (
                <div
                  key={req.code}
                  className={`rounded-lg border p-4 transition-colors ${
                    checked
                      ? "border-[#00629B]/40 bg-[#E6F1F7]/40"
                      : errorMsg
                        ? "border-rose-300 bg-rose-50/40"
                        : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id={req.code}
                      checked={checked}
                      onCheckedChange={(val) =>
                        updateField(
                          req.code as keyof FormState,
                          Boolean(val) as never
                        )
                      }
                      className="mt-0.5"
                    />
                    <div className="space-y-1">
                      <Label
                        htmlFor={req.code}
                        className="cursor-pointer text-sm font-semibold text-slate-900"
                      >
                        {req.title}
                      </Label>
                      <p className="text-sm text-slate-600">
                        {req.description}
                      </p>
                      {errorMsg && (
                        <p className="text-xs font-medium text-rose-700">
                          {errorMsg}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {seventhSemester && (
              <div
                className={`rounded-lg border-2 p-4 transition-colors ${
                  form.req_seventh_semester_commitment
                    ? "border-amber-400 bg-amber-50/70"
                    : "border-amber-300 bg-amber-50/40"
                }`}
              >
                <div className="mb-2 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-amber-700" />
                  <Badge variant="warning">Requisito de séptimo semestre</Badge>
                </div>
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="req_seventh_semester_commitment"
                    checked={form.req_seventh_semester_commitment}
                    onCheckedChange={(val) =>
                      updateField(
                        "req_seventh_semester_commitment",
                        Boolean(val)
                      )
                    }
                    className="mt-0.5"
                  />
                  <div className="space-y-1">
                    <Label
                      htmlFor="req_seventh_semester_commitment"
                      className="cursor-pointer text-sm font-medium leading-relaxed text-slate-900"
                    >
                      {SEVENTH_SEMESTER_REQUIREMENT.description}
                    </Label>
                    <p className="text-xs text-amber-800">
                      En el Paso 4 deberás adjuntar una carta de compromiso
                      firmada en formato PDF.
                    </p>
                    {errors.req_seventh_semester_commitment && (
                      <p className="text-xs font-medium text-rose-700">
                        {errors.req_seventh_semester_commitment}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* PASO 3: INFORMACIÓN DE LA CANDIDATURA */}
      {step === 3 && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Paso 3. Información de la candidatura</CardTitle>
            <CardDescription>
              Selecciona el tipo de organismo, el organismo y el cargo al que
              deseas postularte. Al cambiar una categoría se reinician las
              selecciones dependientes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="organizationType">Tipo de organismo *</Label>
                <Select
                  value={form.organizationType}
                  onValueChange={(value) =>
                    handleOrganizationTypeChange(value as OrganizationType)
                  }
                >
                  <SelectTrigger id="organizationType">
                    <SelectValue placeholder="Selecciona el tipo de organismo" />
                  </SelectTrigger>
                  <SelectContent>
                    {ORGANIZATION_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.organizationType && (
                  <p className="text-xs font-medium text-rose-700">
                    {errors.organizationType}
                  </p>
                )}
              </div>

              {form.organizationType &&
                form.organizationType !== "rama_estudiantil" && (
                  <div className="space-y-2">
                    <Label htmlFor="organization">
                      {form.organizationType === "capitulo_tecnico"
                        ? "Capítulo Técnico *"
                        : "Grupo de Afinidad *"}
                    </Label>
                    <Select
                      value={form.organization}
                      onValueChange={handleOrganizationChange}
                    >
                      <SelectTrigger id="organization">
                        <SelectValue placeholder="Selecciona el organismo" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableOrganizations.map((org) => (
                          <SelectItem key={org.value} value={org.value}>
                            {org.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.organization && (
                      <p className="text-xs font-medium text-rose-700">
                        {errors.organization}
                      </p>
                    )}
                  </div>
                )}

              {form.organizationType && (
                <div
                  className={
                    form.organizationType === "rama_estudiantil"
                      ? "space-y-2 md:col-span-2"
                      : "space-y-2"
                  }
                >
                  <Label htmlFor="position">Cargo a postularse *</Label>
                  <Select
                    value={form.position}
                    onValueChange={handlePositionChange}
                    disabled={
                      form.organizationType !== "rama_estudiantil" &&
                      !form.organization
                    }
                  >
                    <SelectTrigger id="position">
                      <SelectValue
                        placeholder={
                          form.organizationType !== "rama_estudiantil" &&
                          !form.organization
                            ? "Primero selecciona el organismo"
                            : "Selecciona el cargo"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {availablePositions.map((pos) => (
                        <SelectItem key={pos} value={pos}>
                          {pos}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.position && (
                    <p className="text-xs font-medium text-rose-700">
                      {errors.position}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Tarjeta resumen de selección */}
            {form.organizationType && form.organization && form.position && (
              <div className="rounded-xl border border-[#CCE2EF] bg-[#E6F1F7]/60 p-5">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#004B77]">
                  <UserCheck className="h-4 w-4" />
                  Resumen de candidatura seleccionada
                </div>
                <dl className="grid gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-slate-600">Categoría</dt>
                    <dd className="font-semibold text-slate-900">
                      {getOrganizationTypeLabel(form.organizationType)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-600">Organismo</dt>
                    <dd className="font-semibold text-slate-900">
                      {getOrganizationDisplayLabel(
                        form.organizationType,
                        form.organization
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-600">Cargo</dt>
                    <dd className="font-semibold text-slate-900">
                      {form.position}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {/* Antigüedad en IEEE (obligatoria según organismo) */}
            {form.organizationType && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Antigüedad en IEEE *
                    </h3>
                    <p className="text-xs text-slate-600">
                      Indica la fecha de inicio de tu pertenencia a IEEE (no la
                      fecha de renovación). Mínimo requerido para{" "}
                      <strong>
                        {getOrganizationTypeLabel(form.organizationType)}
                      </strong>
                      : <strong>{requiredMembershipMonths} meses</strong>.
                    </p>
                  </div>
                  {form.ieeeMembershipStartDate && membershipTenure.valid && (
                    <Badge
                      variant={
                        membershipTenure.totalMonths >= requiredMembershipMonths
                          ? "success"
                          : "destructive"
                      }
                    >
                      {membershipTenure.totalMonths >= requiredMembershipMonths
                        ? `Cumple (${membershipTenure.formatted})`
                        : `Insuficiente (${membershipTenure.formatted})`}
                    </Badge>
                  )}
                </div>

                <div className="max-w-xs space-y-1.5">
                  <Label htmlFor="ieeeMembershipStartDate">
                    Fecha de inicio de membresía IEEE *
                  </Label>
                  <Input
                    id="ieeeMembershipStartDate"
                    type="date"
                    max={getTodayGuayaquilDateString()}
                    value={form.ieeeMembershipStartDate}
                    onChange={(e) =>
                      updateField("ieeeMembershipStartDate", e.target.value)
                    }
                  />
                  {errors.ieeeMembershipStartDate && (
                    <p className="text-xs font-medium text-rose-700">
                      {errors.ieeeMembershipStartDate}
                    </p>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  Esta fecha será verificada administrativamente por la Comisión
                  Electoral junto con tu comprobante de membresía IEEE.
                </p>
              </div>
            )}

            {/* Requisitos específicos para todos los cargos de la Rama Estudiantil */}
            {isRama && (
              <div className="space-y-5 rounded-xl border-2 border-[#CCE2EF] bg-slate-50 p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#00629B] text-white">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Requisitos específicos para cargos de la Rama Estudiantil
                    </h3>
                    <p className="text-sm text-slate-600">
                      Estos tres requisitos son obligatorios para todos los
                      cargos de la Rama Estudiantil IEEE-UTN (Presidente,
                      Vicepresidente, Secretario, Tesorero, Web Master y
                      Coordinador de Membresías).
                    </p>
                  </div>
                </div>

                {/* Requisito específico 1 */}
                <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="req_presidential_activity"
                      checked={form.req_presidential_activity}
                      onCheckedChange={(val) =>
                        updateField("req_presidential_activity", Boolean(val))
                      }
                      className="mt-0.5"
                    />
                    <div className="space-y-1">
                      <Label
                        htmlFor="req_presidential_activity"
                        className="cursor-pointer text-sm font-semibold text-slate-900"
                      >
                        {RAMA_SPECIFIC_REQUIREMENTS[0].title}
                      </Label>
                      <p className="text-sm text-slate-600">
                        {RAMA_SPECIFIC_REQUIREMENTS[0].description}
                      </p>
                      {errors.req_presidential_activity && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors.req_presidential_activity}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="activityName">
                        Nombre de la actividad o evento *
                      </Label>
                      <Input
                        id="activityName"
                        value={form.activityName}
                        onChange={(e) =>
                          updateField("activityName", e.target.value)
                        }
                        placeholder="Ej. IEEE Day UTN 2026"
                      />
                      {errors["presidentialExperience.activityName"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["presidentialExperience.activityName"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="participationRole">
                        Rol desempeñado *
                      </Label>
                      <Input
                        id="participationRole"
                        value={form.participationRole}
                        onChange={(e) =>
                          updateField("participationRole", e.target.value)
                        }
                        placeholder="Ej. Organizador / Coorganizador / Colaborador"
                      />
                      {errors["presidentialExperience.participationRole"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["presidentialExperience.participationRole"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="participationYear">
                        Año de participación *
                      </Label>
                      <Input
                        id="participationYear"
                        type="number"
                        min={2015}
                        max={2027}
                        value={form.participationYear}
                        onChange={(e) =>
                          updateField("participationYear", e.target.value)
                        }
                        placeholder="2026"
                      />
                      {errors["presidentialExperience.participationYear"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["presidentialExperience.participationYear"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="description">
                        Descripción breve de tu participación *
                      </Label>
                      <Textarea
                        id="description"
                        value={form.description}
                        onChange={(e) =>
                          updateField("description", e.target.value)
                        }
                        placeholder="Describe brevemente tus funciones y aportes en la actividad..."
                      />
                      {errors["presidentialExperience.description"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["presidentialExperience.description"]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Requisito específico 2 */}
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="req_presidential_org_knowledge"
                      checked={form.req_presidential_org_knowledge}
                      onCheckedChange={(val) =>
                        updateField(
                          "req_presidential_org_knowledge",
                          Boolean(val)
                        )
                      }
                      className="mt-0.5"
                    />
                    <div className="space-y-1">
                      <Label
                        htmlFor="req_presidential_org_knowledge"
                        className="cursor-pointer text-sm font-semibold text-slate-900"
                      >
                        {RAMA_SPECIFIC_REQUIREMENTS[1].title}
                      </Label>
                      <p className="text-sm leading-relaxed text-slate-600">
                        «{RAMA_SPECIFIC_REQUIREMENTS[1].description}»
                      </p>
                      {errors.req_presidential_org_knowledge && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors.req_presidential_org_knowledge}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Requisito específico 3 */}
                <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                  <div className="space-y-1.5">
                    <p className="text-sm font-semibold text-slate-900">
                      {RAMA_SPECIFIC_REQUIREMENTS[2].title}
                    </p>
                    <p className="text-xs text-slate-600">
                      Al aceptar esta declaración confirmas conocer los
                      siguientes aspectos (no se requiere adjuntar documento
                      adicional):
                    </p>
                    <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600">
                      {UTN_DOCUMENTATION_KNOWLEDGE_POINTS.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex items-start gap-3 border-t border-slate-100 pt-3">
                    <Checkbox
                      id="req_utn_general_organ_knowledge"
                      checked={form.req_utn_general_organ_knowledge}
                      onCheckedChange={(val) =>
                        updateField(
                          "req_utn_general_organ_knowledge",
                          Boolean(val)
                        )
                      }
                      className="mt-0.5"
                    />
                    <div className="space-y-1">
                      <Label
                        htmlFor="req_utn_general_organ_knowledge"
                        className="cursor-pointer text-sm font-normal leading-relaxed text-slate-800"
                      >
                        «{RAMA_SPECIFIC_REQUIREMENTS[2].description}»
                      </Label>
                      {errors.req_utn_general_organ_knowledge && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors.req_utn_general_organ_knowledge}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#003554]">
                  Recuerda: en el siguiente paso deberás adjuntar la{" "}
                  <strong>
                    evidencia documental de participación en actividades IEEE
                  </strong>{" "}
                  en formato PDF.
                </p>

                {/* Experiencia en liderazgo y organización (Rama Estudiantil) */}
                <div className="space-y-4 rounded-lg border border-[#CCE2EF] bg-white p-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      Experiencia en liderazgo y organización *
                    </h4>
                    <p className="text-xs text-slate-600">
                      Registra al menos una experiencia liderando proyectos o
                      eventos en clubes académicos, o como organizador /
                      coorganizador en proyectos externos en el ámbito
                      universitario (no limitado a IEEE).
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="leadershipTitle">
                        Nombre del proyecto, evento o actividad *
                      </Label>
                      <Input
                        id="leadershipTitle"
                        value={form.leadershipTitle}
                        onChange={(e) =>
                          updateField("leadershipTitle", e.target.value)
                        }
                        placeholder="Ej. Hackathon Universitario de Innovación"
                      />
                      {errors["leadershipExperience.title"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["leadershipExperience.title"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="leadershipOrg">
                        Institución, club académico u organización responsable *
                      </Label>
                      <Input
                        id="leadershipOrg"
                        value={form.leadershipOrg}
                        onChange={(e) =>
                          updateField("leadershipOrg", e.target.value)
                        }
                        placeholder="Ej. Club de Robótica UTN"
                      />
                      {errors["leadershipExperience.organizationName"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["leadershipExperience.organizationName"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="leadershipRoleType">
                        Tipo de participación *
                      </Label>
                      <Select
                        value={form.leadershipRoleType}
                        onValueChange={(value) =>
                          updateField("leadershipRoleType", value)
                        }
                      >
                        <SelectTrigger id="leadershipRoleType">
                          <SelectValue placeholder="Selecciona un rol" />
                        </SelectTrigger>
                        <SelectContent>
                          {LEADERSHIP_ROLE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors["leadershipExperience.roleType"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["leadershipExperience.roleType"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="leadershipYear">
                        Año de realización *
                      </Label>
                      <Input
                        id="leadershipYear"
                        type="number"
                        min={2015}
                        max={2027}
                        value={form.leadershipYear}
                        onChange={(e) =>
                          updateField("leadershipYear", e.target.value)
                        }
                        placeholder="2026"
                      />
                      {errors["leadershipExperience.year"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["leadershipExperience.year"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="leadershipDescription">
                        Descripción breve de responsabilidades y actividades *
                      </Label>
                      <Textarea
                        id="leadershipDescription"
                        value={form.leadershipDescription}
                        onChange={(e) =>
                          updateField("leadershipDescription", e.target.value)
                        }
                        placeholder="Describe brevemente las responsabilidades que asumiste..."
                      />
                      {errors["leadershipExperience.description"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["leadershipExperience.description"]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Requisitos adicionales exclusivos para Presidencias de Capítulos Técnicos y Grupos de Afinidad */}
            {isSubPresident && (
              <div className="space-y-5 rounded-xl border-2 border-[#CCE2EF] bg-slate-50 p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#00629B] text-white">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Requisitos adicionales para Presidencia de{" "}
                      {form.organizationType === "capitulo_tecnico"
                        ? "Capítulo Técnico"
                        : "Grupo de Afinidad"}
                    </h3>
                    <p className="text-sm text-slate-600">
                      Estos dos requisitos aplican exclusivamente a la
                      postulación para el cargo de Presidente.
                    </p>
                  </div>
                </div>

                {/* Participación institucional */}
                <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      1. Participación institucional en IEEE-UTN *
                    </h4>
                    <p className="text-xs text-slate-600">
                      Registra al menos una asistencia o apoyo logístico en
                      eventos internos de IEEE-UTN.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="instPartTitle">
                        Nombre del evento o actividad institucional *
                      </Label>
                      <Input
                        id="instPartTitle"
                        value={form.instPartTitle}
                        onChange={(e) =>
                          updateField("instPartTitle", e.target.value)
                        }
                        placeholder="Ej. Taller IEEE-UTN 2026"
                      />
                      {errors["institutionalParticipation.title"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["institutionalParticipation.title"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="instPartRoleType">
                        Tipo de participación *
                      </Label>
                      <Select
                        value={form.instPartRoleType}
                        onValueChange={(value) =>
                          updateField("instPartRoleType", value)
                        }
                      >
                        <SelectTrigger id="instPartRoleType">
                          <SelectValue placeholder="Selecciona un tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          {INSTITUTIONAL_PARTICIPATION_ROLE_OPTIONS.map(
                            (opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            )
                          )}
                        </SelectContent>
                      </Select>
                      {errors["institutionalParticipation.roleType"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["institutionalParticipation.roleType"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="instPartYear">
                        Año de participación *
                      </Label>
                      <Input
                        id="instPartYear"
                        type="number"
                        min={2015}
                        max={2027}
                        value={form.instPartYear}
                        onChange={(e) =>
                          updateField("instPartYear", e.target.value)
                        }
                        placeholder="2026"
                      />
                      {errors["institutionalParticipation.year"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["institutionalParticipation.year"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="instPartDescription">
                        Descripción breve de tu participación *
                      </Label>
                      <Textarea
                        id="instPartDescription"
                        value={form.instPartDescription}
                        onChange={(e) =>
                          updateField("instPartDescription", e.target.value)
                        }
                        placeholder="Describe brevemente tu asistencia o apoyo logístico..."
                      />
                      {errors["institutionalParticipation.description"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["institutionalParticipation.description"]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Experiencia y representación institucional */}
                <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      2. Experiencia y representación institucional en IEEE *
                    </h4>
                    <p className="text-xs text-slate-600">
                      Registra al menos un cargo, función de representación o
                      responsabilidad institucional dentro de IEEE (embajador,
                      representante, delegado u otro rol similar).
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="instRepTitle">
                        Nombre del cargo o función desempeñada *
                      </Label>
                      <Input
                        id="instRepTitle"
                        value={form.instRepTitle}
                        onChange={(e) =>
                          updateField("instRepTitle", e.target.value)
                        }
                        placeholder="Ej. Embajador IEEE / Representante estudiantil"
                      />
                      {errors["institutionalRepresentation.title"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["institutionalRepresentation.title"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="instRepOrg">
                        Organismo, capítulo, grupo o instancia de IEEE *
                      </Label>
                      <Input
                        id="instRepOrg"
                        value={form.instRepOrg}
                        onChange={(e) =>
                          updateField("instRepOrg", e.target.value)
                        }
                        placeholder="Ej. IEEE-UTN / Capítulo CS"
                      />
                      {errors["institutionalRepresentation.organizationName"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {
                            errors[
                              "institutionalRepresentation.organizationName"
                            ]
                          }
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="instRepPeriod">
                        Año o período de desempeño *
                      </Label>
                      <Input
                        id="instRepPeriod"
                        value={form.instRepPeriod}
                        onChange={(e) =>
                          updateField("instRepPeriod", e.target.value)
                        }
                        placeholder="Ej. 2025–2026"
                      />
                      {errors["institutionalRepresentation.periodText"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["institutionalRepresentation.periodText"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="instRepDescription">
                        Descripción breve de las responsabilidades asumidas *
                      </Label>
                      <Textarea
                        id="instRepDescription"
                        value={form.instRepDescription}
                        onChange={(e) =>
                          updateField("instRepDescription", e.target.value)
                        }
                        placeholder="Describe brevemente tus funciones y responsabilidades..."
                      />
                      {errors["institutionalRepresentation.description"] && (
                        <p className="text-xs font-medium text-rose-700">
                          {errors["institutionalRepresentation.description"]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* PASO 4: CARGA DE DOCUMENTACIÓN */}
      {step === 4 && (
        <Card className="bg-white">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Paso 4. Carga de documentación</CardTitle>
                <CardDescription>
                  Adjunta cada documento requerido en formato PDF (máximo{" "}
                  {maxSizeMb} MB por archivo). Los archivos se almacenarán en un
                  repositorio privado de acceso restringido.
                </CardDescription>
              </div>
              <Badge
                variant={missingDocs.length === 0 ? "success" : "warning"}
                className="gap-1.5"
              >
                <FileCheck2 className="h-3.5 w-3.5" />
                {requiredDocs.length - missingDocs.length} de{" "}
                {requiredDocs.length} cargados
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {requiredDocs.map((docType) => (
              <DocumentUploadCard
                key={docType}
                definition={DOCUMENT_DEFINITIONS[docType]}
                file={files[docType]}
                maxSizeMb={maxSizeMb}
                error={fileErrors[docType]}
                disabled={submitting}
                onSelect={(file) => handleFileSelect(docType, file)}
                onRemove={() => handleFileRemove(docType)}
              />
            ))}
          </CardContent>
        </Card>
      )}

      {/* PASO 5: RESUMEN, DECLARACIÓN Y ENVÍO */}
      {step === 5 && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Paso 5. Resumen, declaración y envío</CardTitle>
            <CardDescription>
              Revisa cuidadosamente toda tu información antes de enviar tu
              candidatura. Una vez enviada no podrás modificarla desde este
              portal.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Información personal */}
            <section className="rounded-xl border border-slate-200 p-5">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-[#00629B]">
                Información personal y fotografía
              </h3>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                {photoPreviewUrl && (
                  <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm aspect-square">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoPreviewUrl}
                      alt="Fotografía del postulante"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <dl className="grid flex-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-xs text-slate-500">Nombre completo</dt>
                  <dd className="font-medium text-slate-900">
                    {form.firstName} {form.lastName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Cédula</dt>
                  <dd className="font-medium text-slate-900">
                    {form.identificationNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    Correo institucional
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {form.institutionalEmail.toLowerCase()}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Teléfono</dt>
                  <dd className="font-medium text-slate-900">{form.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Carrera</dt>
                  <dd className="font-medium text-slate-900">{form.career}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Semestre</dt>
                  <dd className="font-medium text-slate-900">
                    {SEMESTERS.find((s) => s.value === form.semester)?.label ??
                      form.semester}
                  </dd>
                </div>
              </dl>
              </div>
            </section>

            {/* Candidatura */}
            <section className="rounded-xl border border-slate-200 p-5">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#00629B]">
                Información de candidatura
              </h3>
              <dl className="grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-slate-500">Categoría</dt>
                  <dd className="font-medium text-slate-900">
                    {form.organizationType
                      ? getOrganizationTypeLabel(form.organizationType)
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Organismo</dt>
                  <dd className="font-medium text-slate-900">
                    {form.organizationType
                      ? getOrganizationDisplayLabel(
                          form.organizationType,
                          form.organization
                        )
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Cargo</dt>
                  <dd className="font-medium text-slate-900">
                    {form.position}
                  </dd>
                </div>
                <div className="sm:col-span-3">
                  <dt className="text-xs text-slate-500">
                    Membresía IEEE (antigüedad)
                  </dt>
                  <dd className="font-medium text-slate-900">
                    Inicio: {form.ieeeMembershipStartDate || "—"} ·{" "}
                    {membershipTenure.formatted} (mínimo requerido:{" "}
                    {requiredMembershipMonths} meses)
                  </dd>
                </div>
              </dl>
            </section>

            {/* Requisitos */}
            <section className="rounded-xl border border-slate-200 p-5">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#00629B]">
                Requisitos confirmados
              </h3>
              <ul className="space-y-2 text-sm text-slate-700">
                {GENERAL_REQUIREMENTS.map((req) => (
                  <li key={req.code} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{req.title}</span>
                  </li>
                ))}
                {seventhSemester && (
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{SEVENTH_SEMESTER_REQUIREMENT.title}</span>
                  </li>
                )}
                {isRama && (
                  <>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        Participación en actividad IEEE:{" "}
                        <strong>{form.activityName}</strong> (
                        {form.participationRole}, {form.participationYear})
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        Conocimiento de la estructura organizativa de IEEE y las
                        responsabilidades de la Rama Estudiantil
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        Conocimiento del órgano general de la Universidad
                        Técnica del Norte y su gestión documental institucional
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        Experiencia en liderazgo y organización:{" "}
                        <strong>{form.leadershipTitle}</strong> (
                        {form.leadershipOrg}, {form.leadershipYear})
                      </span>
                    </li>
                  </>
                )}
                {isSubPresident && (
                  <>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        Participación institucional IEEE-UTN:{" "}
                        <strong>{form.instPartTitle}</strong> (
                        {form.instPartYear})
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        Representación institucional IEEE:{" "}
                        <strong>{form.instRepTitle}</strong> (
                        {form.instRepOrg}, {form.instRepPeriod})
                      </span>
                    </li>
                  </>
                )}
              </ul>
            </section>

            {/* Documentación */}
            <section className="rounded-xl border border-slate-200 p-5">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#00629B]">
                Documentación adjunta
              </h3>
              <ul className="space-y-2.5 text-sm">
                {requiredDocs.map((docType) => {
                  const file = files[docType];
                  return (
                    <li
                      key={docType}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
                    >
                      <span className="font-medium text-slate-800">
                        {DOCUMENT_DEFINITIONS[docType].title}
                      </span>
                      {file ? (
                        <span className="inline-flex items-center gap-2 text-xs text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {file.name} ({formatFileSize(file.size)})
                        </span>
                      ) : (
                        <Badge variant="destructive">Pendiente</Badge>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Declaraciones finales */}
            <section className="space-y-3 rounded-xl border border-[#CCE2EF] bg-[#E6F1F7]/40 p-5">
              <h3 className="text-sm font-semibold text-[#003554]">
                Declaraciones obligatorias
              </h3>
              {FINAL_DECLARATIONS.map((decl) => (
                <div key={decl.code} className="flex items-start gap-3">
                  <Checkbox
                    id={decl.code}
                    checked={form[decl.code]}
                    disabled={submitting}
                    onCheckedChange={(val) =>
                      updateField(decl.code, Boolean(val))
                    }
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor={decl.code}
                    className="cursor-pointer text-sm font-normal leading-relaxed text-slate-800"
                  >
                    {decl.label}{" "}
                    {decl.code === "decl_data_privacy" && (
                      <Link
                        href="/privacidad"
                        target="_blank"
                        className="font-medium text-[#00629B] underline underline-offset-2 hover:text-[#004B77]"
                      >
                        Consultar política de privacidad
                      </Link>
                    )}
                  </Label>
                </div>
              ))}
            </section>

            {missingDocs.length > 0 && (
              <Alert variant="warning">
                Faltan documentos obligatorios por cargar. Regresa al Paso 4
                para completarlos antes de enviar.
              </Alert>
            )}

            {submitting && submitProgress && (
              <Alert variant="info" className="flex items-center gap-3">
                <Loader2 className="h-4 w-4 animate-spin text-[#00629B]" />
                <span>{submitProgress}</span>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
      </StepTransition>

      {/* Botones de navegación */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {step > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={submitting || checkingDuplicate}
              className="w-full sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" />
              Anterior
            </Button>
          ) : (
            <Button asChild variant="ghost" className="w-full sm:w-auto">
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Volver al inicio
              </Link>
            </Button>
          )}
        </div>

        <div>
          {step < 5 ? (
            <Button
              type="button"
              onClick={handleNext}
              disabled={checkingDuplicate || photoProcessing}
              className="w-full sm:w-auto"
            >
              {checkingDuplicate ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verificando...
                </>
              ) : (
                <>
                  Siguiente
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              size="lg"
              className="w-full sm:w-auto"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Enviando candidatura...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Enviar candidatura
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
