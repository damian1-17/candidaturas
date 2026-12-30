import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  History,
  User,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { StatusBadge } from "@/components/admin/status-badge";
import { CandidatePhoto } from "@/components/admin/candidate-photo";
import { DeleteCandidacyDialog } from "@/components/admin/delete-candidacy-dialog";
import {
  DocumentsReviewPanel,
  StatusUpdateForm,
} from "@/components/admin/candidacy-detail-actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/admin";
import { getCandidacyDetail } from "@/lib/admin/queries";
import {
  calculateMembershipTenure,
  getExperienceRoleLabel,
  getOrganizationDisplayLabel,
  getOrganizationTypeLabel,
  getRequiredMembershipMonths,
  isChapterOrGroupPresident,
  isRamaEstudiantil,
  isSeventhSemester,
  RAMA_SPECIFIC_REQUIREMENTS,
  REQUIREMENT_LABELS,
  SEMESTERS,
} from "@/config/candidacy";
import { formatLongDateTime } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Detalle de candidatura",
};

export default async function AdminCandidacyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    notFound();
  }

  const detail = await getCandidacyDetail(id);
  if (!detail) {
    notFound();
  }

  const generalDeclarations = detail.requirement_declarations.filter(
    (d) =>
      d.requirement_code.startsWith("req_") &&
      d.requirement_code !== "req_seventh_semester_commitment" &&
      d.requirement_code !== "req_presidential_activity" &&
      d.requirement_code !== "req_presidential_org_knowledge" &&
      d.requirement_code !== "req_utn_general_organ_knowledge"
  );

  const seventhDeclaration = detail.requirement_declarations.find(
    (d) => d.requirement_code === "req_seventh_semester_commitment"
  );
  const activityDeclaration = detail.requirement_declarations.find(
    (d) => d.requirement_code === "req_presidential_activity"
  );
  const ieeeKnowledgeDeclaration = detail.requirement_declarations.find(
    (d) => d.requirement_code === "req_presidential_org_knowledge"
  );
  const utnKnowledgeDeclaration = detail.requirement_declarations.find(
    (d) => d.requirement_code === "req_utn_general_organ_knowledge"
  );

  const participationEvidenceDoc = detail.documents.find(
    (doc) => doc.document_type === "ieee_participation_evidence"
  );

  const finalDeclarations = detail.requirement_declarations.filter((d) =>
    d.requirement_code.startsWith("decl_")
  );

  const isRama = isRamaEstudiantil(detail.organization_type);
  const isSubPresident = isChapterOrGroupPresident(
    detail.organization_type,
    detail.position
  );
  const requiredMonths = getRequiredMembershipMonths(detail.organization_type);
  const membershipTenure = calculateMembershipTenure(
    detail.candidate.ieee_membership_start_date,
    new Date(detail.submitted_at)
  );
  const meetsTenure =
    membershipTenure.valid && membershipTenure.totalMonths >= requiredMonths;

  const leadershipExperiences = detail.candidacy_experiences.filter(
    (e) => e.experience_type === "leadership_organization"
  );
  const institutionalParticipations = detail.candidacy_experiences.filter(
    (e) => e.experience_type === "institutional_participation"
  );
  const institutionalRepresentations = detail.candidacy_experiences.filter(
    (e) => e.experience_type === "institutional_representation"
  );

  const showRamaSection =
    isRama ||
    Boolean(detail.presidential_experience) ||
    Boolean(activityDeclaration) ||
    Boolean(ieeeKnowledgeDeclaration) ||
    Boolean(utnKnowledgeDeclaration) ||
    leadershipExperiences.length > 0;
  const showSubPresidentSection =
    isSubPresident ||
    institutionalParticipations.length > 0 ||
    institutionalRepresentations.length > 0;
  const showSpecificSection = true;

  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <Link
              href="/admin/candidaturas"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#00629B] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al listado
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">
                {detail.candidate.first_name} {detail.candidate.last_name}
              </h1>
              <StatusBadge status={detail.status} />
            </div>
            <p className="text-sm text-slate-600">
              Código:{" "}
              <span className="font-mono font-semibold text-slate-900">
                {detail.unique_code}
              </span>{" "}
              · Registrada el {formatLongDateTime(detail.submitted_at)}
            </p>
          </div>
          {admin.role === "super_admin" && (
            <div className="shrink-0">
              <DeleteCandidacyDialog
                candidacyId={detail.id}
                candidateName={`${detail.candidate.first_name} ${detail.candidate.last_name}`}
                position={detail.position}
                organization={detail.organization}
                email={detail.candidate.institutional_email}
                redirectAfterDelete="/admin/candidaturas"
                size="default"
              />
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Columna principal */}
          <div className="space-y-6 lg:col-span-2">
            {/* Información personal */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <User className="h-4 w-4 text-[#00629B]" />
                  Información personal
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                  <div className="flex flex-col items-center gap-1.5">
                    <CandidatePhoto
                      candidateId={detail.candidate.id}
                      hasPhoto={Boolean(detail.candidate.photo_path)}
                      alt={`${detail.candidate.first_name} ${detail.candidate.last_name}`}
                      size="lg"
                      allowZoom
                    />
                    {detail.candidate.photo_path && (
                      <span className="text-[11px] text-slate-500">
                        Clic para ampliar
                      </span>
                    )}
                  </div>
                  <dl className="grid w-full flex-1 gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-slate-500">Nombres</dt>
                    <dd className="font-medium text-slate-900">
                      {detail.candidate.first_name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Apellidos</dt>
                    <dd className="font-medium text-slate-900">
                      {detail.candidate.last_name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Cédula</dt>
                    <dd className="font-medium tabular-nums text-slate-900">
                      {detail.candidate.identification_number}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">
                      Correo institucional
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {detail.candidate.institutional_email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Teléfono</dt>
                    <dd className="font-medium text-slate-900">
                      {detail.candidate.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Semestre</dt>
                    <dd className="font-medium text-slate-900">
                      {SEMESTERS.find(
                        (s) => s.value === detail.candidate.semester
                      )?.label ?? `Semestre ${detail.candidate.semester}`}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">Carrera</dt>
                    <dd className="font-medium text-slate-900">
                      {detail.candidate.career}
                    </dd>
                  </div>
                </dl>
                </div>
              </CardContent>
            </Card>

            {/* Información de postulación */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-base">
                  Información de postulación
                </CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-slate-500">
                      Tipo de organismo
                    </dt>
                    <dd className="font-semibold text-slate-900">
                      {getOrganizationTypeLabel(detail.organization_type)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Organismo</dt>
                    <dd className="font-semibold text-slate-900">
                      {getOrganizationDisplayLabel(
                        detail.organization_type,
                        detail.organization
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Cargo</dt>
                    <dd className="font-semibold text-slate-900">
                      {detail.position}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            {/* Requisitos generales */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-base">
                  Requisitos generales y declaraciones
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2 text-sm">
                  {generalDeclarations.map((decl) => (
                    <li key={decl.id} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span className="text-slate-800">
                        {REQUIREMENT_LABELS[decl.requirement_code] ??
                          decl.requirement_code}
                      </span>
                    </li>
                  ))}
                </ul>

                {finalDeclarations.length > 0 && (
                  <div className="border-t border-slate-100 pt-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Declaraciones finales
                    </p>
                    <ul className="space-y-2 text-sm">
                      {finalDeclarations.map((decl) => (
                        <li key={decl.id} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                          <span className="text-slate-700">
                            {REQUIREMENT_LABELS[decl.requirement_code] ??
                              decl.requirement_code}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Requisitos específicos (solo si aplican) */}
            {showSpecificSection && (
              <Card className="border-[#CCE2EF] bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Award className="h-4 w-4 text-[#00629B]" />
                    Requisitos específicos aplicables
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Antigüedad en IEEE */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#004B77]">
                        Antigüedad en IEEE
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          !detail.candidate.ieee_membership_start_date
                            ? "border-amber-200 bg-amber-50 text-amber-800"
                            : meetsTenure
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-rose-200 bg-rose-50 text-rose-800"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {!detail.candidate.ieee_membership_start_date
                          ? "Requiere revisión"
                          : meetsTenure
                            ? "Cumple"
                            : "No cumple"}
                      </span>
                    </div>
                    <dl className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <dt className="text-xs text-slate-500">
                          Fecha de inicio declarada
                        </dt>
                        <dd className="font-semibold text-slate-900">
                          {detail.candidate.ieee_membership_start_date ??
                            "No registrada (registro previo)"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">
                          Antigüedad calculada al envío
                        </dt>
                        <dd className="font-semibold text-slate-900">
                          {detail.candidate.ieee_membership_start_date
                            ? membershipTenure.formatted
                            : "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">
                          Mínimo requerido
                        </dt>
                        <dd className="font-semibold text-slate-900">
                          {requiredMonths} meses
                        </dd>
                      </div>
                    </dl>
                    <p className="text-xs text-slate-500">
                      Verificar la fecha de inicio contra el comprobante de
                      membresía IEEE adjunto antes de aprobar la candidatura.
                    </p>
                  </div>

                  {(isSeventhSemester(detail.candidate.semester) ||
                    seventhDeclaration) && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4 text-sm">
                      <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                        Compromiso de continuidad (Séptimo semestre)
                      </p>
                      <p className="mt-1.5 flex items-start gap-2 text-slate-800">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                        <span>
                          {REQUIREMENT_LABELS.req_seventh_semester_commitment} —{" "}
                          <strong>
                            {seventhDeclaration?.accepted
                              ? "Aceptada"
                              : "Pendiente"}
                          </strong>
                        </span>
                      </p>
                    </div>
                  )}

                  {showRamaSection && (
                    <>
                      {/* 1. Participación en actividades IEEE */}
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#004B77]">
                            Participación en actividades IEEE (Rama Estudiantil)
                          </p>
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" />
                            {activityDeclaration?.accepted
                              ? "Confirmada"
                              : "No registrada"}
                          </span>
                        </div>

                        {detail.presidential_experience && (
                          <dl className="grid gap-3 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                              <dt className="text-xs text-slate-500">
                                Actividad o evento
                              </dt>
                              <dd className="font-semibold text-slate-900">
                                {detail.presidential_experience.activity_name}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-slate-500">
                                Rol desempeñado
                              </dt>
                              <dd className="font-medium text-slate-900">
                                {detail.presidential_experience.participation_role}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-slate-500">Año</dt>
                              <dd className="font-medium text-slate-900">
                                {detail.presidential_experience.participation_year}
                              </dd>
                            </div>
                            <div className="sm:col-span-2">
                              <dt className="text-xs text-slate-500">
                                Descripción
                              </dt>
                              <dd className="text-slate-700 leading-relaxed">
                                {detail.presidential_experience.description}
                              </dd>
                            </div>
                          </dl>
                        )}

                        <div className="border-t border-slate-200 pt-2 text-xs text-slate-600">
                          <strong>Evidencia documental adjunta:</strong>{" "}
                          {participationEvidenceDoc
                            ? `${participationEvidenceDoc.file_name} (ver sección "Documentación adjunta")`
                            : "Pendiente / no encontrada"}
                        </div>
                      </div>

                      {/* 2. Conocimiento organizativo de IEEE */}
                      <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#004B77]">
                            Conocimiento organizativo de IEEE
                          </p>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              ieeeKnowledgeDeclaration?.accepted
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-slate-200 bg-slate-100 text-slate-600"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {ieeeKnowledgeDeclaration?.accepted
                              ? "Aceptada"
                              : "No registrada"}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">
                          «{RAMA_SPECIFIC_REQUIREMENTS[1].description}»
                        </p>
                      </div>

                      {/* 3. Conocimiento del órgano general de la UTN */}
                      <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#004B77]">
                            Conocimiento del órgano general de la UTN y su
                            documentación
                          </p>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              utnKnowledgeDeclaration?.accepted
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-slate-200 bg-slate-100 text-slate-600"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {utnKnowledgeDeclaration?.accepted
                              ? "Aceptada"
                              : "No registrada"}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">
                          «{RAMA_SPECIFIC_REQUIREMENTS[2].description}»
                        </p>
                      </div>

                      {/* 4. Experiencia en liderazgo y organización (Rama Estudiantil) */}
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#004B77]">
                            Experiencia en liderazgo y organización
                          </p>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              leadershipExperiences.length > 0
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-amber-200 bg-amber-50 text-amber-800"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {leadershipExperiences.length > 0
                              ? "Registrada"
                              : "Pendiente / no registrada"}
                          </span>
                        </div>
                        {leadershipExperiences.map((exp) => (
                          <dl
                            key={exp.id}
                            className="grid gap-3 rounded-md border border-slate-200 bg-white p-3 sm:grid-cols-2"
                          >
                            <div className="sm:col-span-2">
                              <dt className="text-xs text-slate-500">
                                Proyecto, evento o actividad
                              </dt>
                              <dd className="font-semibold text-slate-900">
                                {exp.title}
                              </dd>
                            </div>
                            <div className="sm:col-span-2">
                              <dt className="text-xs text-slate-500">
                                Institución, club u organización responsable
                              </dt>
                              <dd className="font-medium text-slate-900">
                                {exp.organization_name ?? "—"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-slate-500">
                                Tipo de participación
                              </dt>
                              <dd className="font-medium text-slate-900">
                                {getExperienceRoleLabel(exp.role_type)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-slate-500">Año</dt>
                              <dd className="font-medium text-slate-900">
                                {exp.period_text}
                              </dd>
                            </div>
                            <div className="sm:col-span-2">
                              <dt className="text-xs text-slate-500">
                                Descripción
                              </dt>
                              <dd className="text-slate-700 leading-relaxed">
                                {exp.description}
                              </dd>
                            </div>
                          </dl>
                        ))}
                      </div>
                    </>
                  )}

                  {showSubPresidentSection && (
                    <>
                      {/* Participación institucional (Presidencia Capítulo/Grupo) */}
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#004B77]">
                            Participación institucional en IEEE-UTN
                          </p>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              institutionalParticipations.length > 0
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-amber-200 bg-amber-50 text-amber-800"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {institutionalParticipations.length > 0
                              ? "Registrada"
                              : "Pendiente / no registrada"}
                          </span>
                        </div>
                        {institutionalParticipations.map((exp) => (
                          <dl
                            key={exp.id}
                            className="grid gap-3 rounded-md border border-slate-200 bg-white p-3 sm:grid-cols-2"
                          >
                            <div className="sm:col-span-2">
                              <dt className="text-xs text-slate-500">
                                Evento o actividad institucional
                              </dt>
                              <dd className="font-semibold text-slate-900">
                                {exp.title}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-slate-500">
                                Tipo de participación
                              </dt>
                              <dd className="font-medium text-slate-900">
                                {getExperienceRoleLabel(exp.role_type)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-slate-500">Año</dt>
                              <dd className="font-medium text-slate-900">
                                {exp.period_text}
                              </dd>
                            </div>
                            <div className="sm:col-span-2">
                              <dt className="text-xs text-slate-500">
                                Descripción
                              </dt>
                              <dd className="text-slate-700 leading-relaxed">
                                {exp.description}
                              </dd>
                            </div>
                          </dl>
                        ))}
                      </div>

                      {/* Experiencia y representación institucional (Presidencia Capítulo/Grupo) */}
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#004B77]">
                            Experiencia y representación institucional en IEEE
                          </p>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              institutionalRepresentations.length > 0
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-amber-200 bg-amber-50 text-amber-800"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {institutionalRepresentations.length > 0
                              ? "Registrada"
                              : "Pendiente / no registrada"}
                          </span>
                        </div>
                        {institutionalRepresentations.map((exp) => (
                          <dl
                            key={exp.id}
                            className="grid gap-3 rounded-md border border-slate-200 bg-white p-3 sm:grid-cols-2"
                          >
                            <div className="sm:col-span-2">
                              <dt className="text-xs text-slate-500">
                                Cargo o función desempeñada
                              </dt>
                              <dd className="font-semibold text-slate-900">
                                {exp.title}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-slate-500">
                                Organismo o instancia de IEEE
                              </dt>
                              <dd className="font-medium text-slate-900">
                                {exp.organization_name ?? "—"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-slate-500">
                                Período de desempeño
                              </dt>
                              <dd className="font-medium text-slate-900">
                                {exp.period_text}
                              </dd>
                            </div>
                            <div className="sm:col-span-2">
                              <dt className="text-xs text-slate-500">
                                Descripción de responsabilidades
                              </dt>
                              <dd className="text-slate-700 leading-relaxed">
                                {exp.description}
                              </dd>
                            </div>
                          </dl>
                        ))}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Documentación */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-base">Documentación adjunta</CardTitle>
                <CardDescription>
                  Visualiza y descarga los PDFs mediante enlaces privados
                  temporales (válidos por 2 minutos).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DocumentsReviewPanel
                  candidacyId={detail.id}
                  documents={detail.documents}
                />
              </CardContent>
            </Card>
          </div>

          {/* Columna lateral: Gestión de estado e historial */}
          <div className="space-y-6">
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-base">Gestión de estado</CardTitle>
                <CardDescription>
                  Actualiza el estado de revisión. Las candidaturas observadas o
                  rechazadas exigen una justificación obligatoria.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <StatusUpdateForm
                  candidacyId={detail.id}
                  currentStatus={detail.status}
                />
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <History className="h-4 w-4 text-[#00629B]" />
                  Historial administrativo
                </CardTitle>
              </CardHeader>
              <CardContent>
                {detail.review_history.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Sin movimientos registrados.
                  </p>
                ) : (
                  <ol className="space-y-4">
                    {detail.review_history.map((entry) => (
                      <li
                        key={entry.id}
                        className="relative border-l-2 border-slate-200 pl-4 pb-1"
                      >
                        <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-[#00629B]" />
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={entry.new_status} />
                          <span className="text-[11px] text-slate-500">
                            {formatLongDateTime(entry.created_at)}
                          </span>
                        </div>
                        {entry.observation && (
                          <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                            {entry.observation}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-slate-500">
                          Responsable:{" "}
                          {entry.administrator?.full_name ??
                            "Sistema (registro inicial)"}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
