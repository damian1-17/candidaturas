import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  CandidacyDetail,
  CandidacyWithCandidate,
  DashboardStats,
} from "@/types/candidacy";
import type { CandidacyStatus, OrganizationType } from "@/config/candidacy";

export interface CandidacyFilterParams {
  q?: string;
  organizationType?: string;
  organization?: string;
  position?: string;
  semester?: string;
  status?: string;
  sort?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

function normalizeCandidateRelation<T extends { candidate: unknown }>(row: T) {
  const candidate = Array.isArray(row.candidate)
    ? row.candidate[0]
    : row.candidate;
  return {
    ...row,
    candidate,
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("candidacies")
    .select(
      "id, candidate_id, unique_code, organization_type, organization, position, status, submitted_at, candidate:candidates(first_name, last_name, photo_path)"
    )
    .order("submitted_at", { ascending: false });

  if (error || !data) {
    return {
      total: 0,
      ramaEstudiantil: 0,
      capitulosTecnicos: 0,
      gruposAfinidad: 0,
      recibida: 0,
      enRevision: 0,
      observada: 0,
      aprobada: 0,
      rechazada: 0,
      byOrganization: [],
      byPosition: [],
      recentCandidacies: [],
    };
  }

  const orgCounts = new Map<string, number>();
  const posCounts = new Map<string, number>();

  let ramaEstudiantil = 0;
  let capitulosTecnicos = 0;
  let gruposAfinidad = 0;
  let recibida = 0;
  let enRevision = 0;
  let observada = 0;
  let aprobada = 0;
  let rechazada = 0;

  for (const row of data) {
    if (row.organization_type === "rama_estudiantil") ramaEstudiantil++;
    else if (row.organization_type === "capitulo_tecnico") capitulosTecnicos++;
    else if (row.organization_type === "grupo_afinidad") gruposAfinidad++;

    if (row.status === "recibida") recibida++;
    else if (row.status === "en_revision") enRevision++;
    else if (row.status === "observada") observada++;
    else if (row.status === "aprobada") aprobada++;
    else if (row.status === "rechazada") rechazada++;

    orgCounts.set(row.organization, (orgCounts.get(row.organization) ?? 0) + 1);
    posCounts.set(row.position, (posCounts.get(row.position) ?? 0) + 1);
  }

  const byOrganization = Array.from(orgCounts.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  const byPosition = Array.from(posCounts.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  const recentCandidacies = data.slice(0, 6).map((row) => {
    const candidate = (
      Array.isArray(row.candidate) ? row.candidate[0] : row.candidate
    ) as {
      first_name: string;
      last_name: string;
      photo_path: string | null;
    } | null;
    return {
      id: row.id,
      candidate_id: row.candidate_id,
      unique_code: row.unique_code,
      candidate_name: candidate
        ? `${candidate.first_name} ${candidate.last_name}`
        : "Sin nombre",
      photo_path: candidate?.photo_path ?? null,
      organization: row.organization,
      position: row.position,
      status: row.status as CandidacyStatus,
      submitted_at: row.submitted_at,
    };
  });

  return {
    total: data.length,
    ramaEstudiantil,
    capitulosTecnicos,
    gruposAfinidad,
    recibida,
    enRevision,
    observada,
    aprobada,
    rechazada,
    byOrganization,
    byPosition,
    recentCandidacies,
  };
}

export async function getFilteredCandidacies(
  params: CandidacyFilterParams
): Promise<{
  items: CandidacyWithCandidate[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const supabase = await createServerSupabaseClient();
  const sortAsc = params.sort === "asc";
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(100, Math.max(5, Number(params.pageSize) || 15));

  let query = supabase
    .from("candidacies")
    .select(
      "id, candidate_id, organization_type, organization, position, status, unique_code, submitted_at, created_at, updated_at, candidate:candidates!inner(id, first_name, last_name, identification_number, institutional_email, phone, career, semester, photo_path, ieee_membership_start_date, created_at, updated_at)"
    )
    .order("submitted_at", { ascending: sortAsc });

  if (
    params.organizationType &&
    ["rama_estudiantil", "capitulo_tecnico", "grupo_afinidad"].includes(
      params.organizationType
    )
  ) {
    query = query.eq(
      "organization_type",
      params.organizationType as OrganizationType
    );
  }

  if (params.organization?.trim()) {
    query = query.eq("organization", params.organization.trim());
  }

  if (params.position?.trim()) {
    query = query.eq("position", params.position.trim());
  }

  if (
    params.status &&
    ["recibida", "en_revision", "observada", "aprobada", "rechazada"].includes(
      params.status
    )
  ) {
    query = query.eq("status", params.status as CandidacyStatus);
  }

  const { data, error } = await query;
  if (error || !data) {
    return { items: [], total: 0, page, pageSize, totalPages: 1 };
  }

  let rows = data.map((row) =>
    normalizeCandidateRelation(row)
  ) as unknown as CandidacyWithCandidate[];

  if (params.semester?.trim()) {
    const sem = Number(params.semester);
    if (Number.isInteger(sem) && sem >= 1 && sem <= 10) {
      rows = rows.filter((row) => row.candidate?.semester === sem);
    }
  }

  const search = params.q?.trim().toLowerCase();
  if (search) {
    rows = rows.filter((row) => {
      const fullName =
        `${row.candidate?.first_name ?? ""} ${row.candidate?.last_name ?? ""}`.toLowerCase();
      return (
        fullName.includes(search) ||
        row.candidate?.identification_number?.toLowerCase().includes(search) ||
        row.unique_code.toLowerCase().includes(search) ||
        row.candidate?.institutional_email?.toLowerCase().includes(search)
      );
    });
  }

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const items = rows.slice(start, start + pageSize);

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export async function getAllFilteredCandidaciesForExport(
  params: Omit<CandidacyFilterParams, "page" | "pageSize">
): Promise<CandidacyWithCandidate[]> {
  const result = await getFilteredCandidacies({
    ...params,
    page: 1,
    pageSize: 10000,
  });
  return result.items;
}

export async function getCandidacyDetail(
  id: string
): Promise<CandidacyDetail | null> {
  const supabase = await createServerSupabaseClient();

  const { data: candidacy, error } = await supabase
    .from("candidacies")
    .select(
      "id, candidate_id, organization_type, organization, position, status, unique_code, submitted_at, created_at, updated_at, candidate:candidates(id, first_name, last_name, identification_number, institutional_email, phone, career, semester, photo_path, ieee_membership_start_date, created_at, updated_at)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !candidacy) return null;

  const [declRes, docsRes, expRes, extraExpRes, histRes] = await Promise.all([
    supabase
      .from("requirement_declarations")
      .select("id, candidacy_id, requirement_code, accepted, accepted_at")
      .eq("candidacy_id", id)
      .order("accepted_at", { ascending: true }),
    supabase
      .from("documents")
      .select(
        "id, candidacy_id, document_type, file_name, storage_path, mime_type, file_size, verified, verified_at, verified_by, uploaded_at"
      )
      .eq("candidacy_id", id)
      .order("uploaded_at", { ascending: true }),
    supabase
      .from("presidential_experience")
      .select(
        "id, candidacy_id, activity_name, participation_role, participation_year, description, created_at"
      )
      .eq("candidacy_id", id)
      .maybeSingle(),
    supabase
      .from("candidacy_experiences")
      .select(
        "id, candidacy_id, experience_type, title, organization_name, role_type, period_text, description, created_at"
      )
      .eq("candidacy_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("review_history")
      .select(
        "id, candidacy_id, administrator_id, previous_status, new_status, observation, created_at, administrator:administrators(full_name, email)"
      )
      .eq("candidacy_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const normalizedCandidacy = normalizeCandidateRelation(candidacy);
  const reviewHistory = (histRes.data ?? []).map((entry) => ({
    ...entry,
    administrator: Array.isArray(entry.administrator)
      ? entry.administrator[0]
      : entry.administrator,
  }));

  return {
    ...(normalizedCandidacy as unknown as CandidacyWithCandidate),
    requirement_declarations: (declRes.data ??
      []) as CandidacyDetail["requirement_declarations"],
    documents: (docsRes.data ?? []) as CandidacyDetail["documents"],
    presidential_experience: (expRes.data ??
      null) as CandidacyDetail["presidential_experience"],
    candidacy_experiences: (extraExpRes.data ??
      []) as CandidacyDetail["candidacy_experiences"],
    review_history: reviewHistory as CandidacyDetail["review_history"],
  };
}

export interface DeletionAuditLogEntry {
  id: string;
  candidacy_id: string;
  unique_code: string;
  candidate_name: string;
  candidate_email: string;
  identification_number: string;
  organization: string;
  position: string;
  previous_status: string;
  administrator_name: string;
  administrator_email: string;
  reason: string;
  deleted_at: string;
}

export async function getDeletionAuditLogs(
  limit = 20
): Promise<DeletionAuditLogEntry[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("deletion_audit_log")
    .select(
      "id, candidacy_id, unique_code, candidate_name, candidate_email, identification_number, organization, position, previous_status, administrator_name, administrator_email, reason, deleted_at"
    )
    .order("deleted_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    return [];
  }

  return data as DeletionAuditLogEntry[];
}
