import type {
  CandidacyExperienceType,
  CandidacyStatus,
  DocumentType,
  OrganizationType,
  RequirementCode,
} from "@/config/candidacy";

export interface AdministratorProfile {
  id: string;
  full_name: string;
  email: string;
  role: "super_admin" | "admin" | "revisor";
  active: boolean;
  created_at: string;
}

export interface CandidateRecord {
  id: string;
  first_name: string;
  last_name: string;
  identification_number: string;
  institutional_email: string;
  phone: string;
  career: string;
  semester: number;
  photo_path: string | null;
  ieee_membership_start_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CandidacyRecord {
  id: string;
  candidate_id: string;
  organization_type: OrganizationType;
  organization: string;
  position: string;
  status: CandidacyStatus;
  unique_code: string;
  submitted_at: string;
  created_at: string;
  updated_at: string;
}

export interface RequirementDeclarationRecord {
  id: string;
  candidacy_id: string;
  requirement_code: RequirementCode;
  accepted: boolean;
  accepted_at: string;
}

export interface DocumentRecord {
  id: string;
  candidacy_id: string;
  document_type: DocumentType;
  file_name: string;
  storage_path: string;
  mime_type: string;
  file_size: number;
  verified: boolean;
  verified_at: string | null;
  verified_by: string | null;
  uploaded_at: string;
}

export interface PresidentialExperienceRecord {
  id: string;
  candidacy_id: string;
  activity_name: string;
  participation_role: string;
  participation_year: number;
  description: string;
  created_at: string;
}

export interface CandidacyExperienceRecord {
  id: string;
  candidacy_id: string;
  experience_type: CandidacyExperienceType;
  title: string;
  organization_name: string | null;
  role_type: string | null;
  period_text: string;
  description: string;
  created_at: string;
}

export interface ReviewHistoryRecord {
  id: string;
  candidacy_id: string;
  administrator_id: string | null;
  previous_status: CandidacyStatus | null;
  new_status: CandidacyStatus;
  observation: string | null;
  created_at: string;
  administrator?: {
    full_name: string;
    email: string;
  } | null;
}

export interface CandidacyWithCandidate extends CandidacyRecord {
  candidate: CandidateRecord;
}

export interface CandidacyDetail extends CandidacyWithCandidate {
  requirement_declarations: RequirementDeclarationRecord[];
  documents: DocumentRecord[];
  presidential_experience: PresidentialExperienceRecord | null;
  candidacy_experiences: CandidacyExperienceRecord[];
  review_history: ReviewHistoryRecord[];
}

export interface CandidacyConfirmation {
  candidacyId: string;
  uniqueCode: string;
  candidateName: string;
  organization: string;
  position: string;
  submittedAt: string;
}

export interface DashboardStats {
  total: number;
  ramaEstudiantil: number;
  capitulosTecnicos: number;
  gruposAfinidad: number;
  recibida: number;
  enRevision: number;
  observada: number;
  aprobada: number;
  rechazada: number;
  byOrganization: Array<{ label: string; value: number }>;
  byPosition: Array<{ label: string; value: number }>;
  recentCandidacies: Array<{
    id: string;
    candidate_id: string;
    unique_code: string;
    candidate_name: string;
    photo_path: string | null;
    organization: string;
    position: string;
    status: CandidacyStatus;
    submitted_at: string;
  }>;
}
