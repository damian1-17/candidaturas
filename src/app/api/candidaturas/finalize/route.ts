import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  getMaxDocumentSizeBytes,
  getMaxPhotoSizeBytes,
  isSupabaseAdminConfigured,
  PHOTO_STORAGE_BUCKET,
  STORAGE_BUCKET,
} from "@/lib/supabase/env";
import {
  isChapterOrGroupPresident,
  isRamaEstudiantil,
  isSeventhSemester,
  type RequirementCode,
} from "@/config/candidacy";
import {
  finalizeSubmissionSchema,
  validateRequiredFileList,
} from "@/lib/validations/candidacy";
import { normalizePhone } from "@/lib/validations/ecuador-id";
import { detectImageMimeType } from "@/lib/utils/image";
import { hasPdfMagicBytes } from "@/lib/utils/pdf";
import { verifyUploadToken } from "@/lib/utils/upload-token";
import { assertCandidacyPeriodOpen } from "@/lib/period/server";

async function cleanupUploadedFiles(
  supabase: ReturnType<typeof createAdminSupabaseClient>,
  documentPaths: string[],
  photoPath?: string | null
) {
  const tasks: Promise<unknown>[] = [];
  if (documentPaths.length > 0) {
    tasks.push(supabase.storage.from(STORAGE_BUCKET).remove(documentPaths));
  }
  if (photoPath) {
    tasks.push(supabase.storage.from(PHOTO_STORAGE_BUCKET).remove([photoPath]));
  }
  try {
    await Promise.all(tasks);
  } catch (err) {
    console.error("No se pudieron limpiar archivos temporales:", err);
  }
}

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Supabase no está configurado en el servidor." },
      { status: 503 }
    );
  }

  const supabase = createAdminSupabaseClient();
  let pathsToCleanup: string[] = [];
  let photoPathToCleanup: string | null = null;

  try {
    const rawBody = await request.json();
    const parsed = finalizeSubmissionSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Datos de candidatura inválidos.",
        },
        { status: 400 }
      );
    }

    const {
      personalInfo,
      generalRequirements,
      candidacy,
      finalDeclarations,
      idempotencyKey,
      uploadToken,
    } = parsed.data;

    const tokenPayload = verifyUploadToken(uploadToken);
    if (!tokenPayload) {
      return NextResponse.json(
        {
          error:
            "El permiso temporal de carga expiró o es inválido. Por favor intenta enviar nuevamente.",
        },
        { status: 400 }
      );
    }

    if (
      tokenPayload.idempotencyKey !== idempotencyKey ||
      tokenPayload.identificationNumber !== personalInfo.identificationNumber ||
      tokenPayload.institutionalEmail !== personalInfo.institutionalEmail
    ) {
      return NextResponse.json(
        {
          error:
            "Los datos de la solicitud no coinciden con los archivos preparados.",
        },
        { status: 400 }
      );
    }

    pathsToCleanup = tokenPayload.files.map((f) => f.storagePath);
    photoPathToCleanup = tokenPayload.photo?.storagePath ?? null;

    // Revalidar período oficial en el instante exacto de confirmar la inscripción
    const periodCheck = await assertCandidacyPeriodOpen();
    if (!periodCheck.ok) {
      await cleanupUploadedFiles(supabase, pathsToCleanup, photoPathToCleanup);
      return NextResponse.json(
        { error: periodCheck.error, periodStatus: periodCheck.snapshot.status },
        { status: periodCheck.statusCode }
      );
    }

    if (!photoPathToCleanup) {
      await cleanupUploadedFiles(supabase, pathsToCleanup);
      return NextResponse.json(
        {
          error:
            "La fotografía del postulante es obligatoria para completar la inscripción.",
        },
        { status: 400 }
      );
    }

    // Idempotencia: devolver confirmación si ya fue registrada
    const { data: existingByKey } = await supabase
      .from("candidacies")
      .select(
        "id, unique_code, organization, position, submitted_at, candidate:candidates(first_name, last_name)"
      )
      .eq("idempotency_key", idempotencyKey)
      .maybeSingle();

    if (existingByKey) {
      const candidateData = Array.isArray(existingByKey.candidate)
        ? existingByKey.candidate[0]
        : existingByKey.candidate;

      return NextResponse.json({
        confirmation: {
          candidacyId: existingByKey.id,
          uniqueCode: existingByKey.unique_code,
          candidateName: candidateData
            ? `${candidateData.first_name} ${candidateData.last_name}`
            : `${personalInfo.firstName} ${personalInfo.lastName}`,
          organization: existingByKey.organization,
          position: existingByKey.position,
          submittedAt: existingByKey.submitted_at,
        },
      });
    }

    const maxSizeBytes = getMaxDocumentSizeBytes();
    const listCheck = validateRequiredFileList({
      semester: personalInfo.semester,
      organizationType: candidacy.organizationType,
      position: candidacy.position,
      files: tokenPayload.files,
      maxSizeBytes,
    });

    if (!listCheck.ok) {
      await cleanupUploadedFiles(supabase, pathsToCleanup, photoPathToCleanup);
      return NextResponse.json({ error: listCheck.message }, { status: 400 });
    }

    // Verificar existencia real, tamaño y MIME real (magic bytes) de la fotografía
    const maxPhotoBytes = getMaxPhotoSizeBytes();
    const { data: photoBlob, error: photoDownloadError } =
      await supabase.storage
        .from(PHOTO_STORAGE_BUCKET)
        .download(photoPathToCleanup);

    if (photoDownloadError || !photoBlob) {
      await cleanupUploadedFiles(supabase, pathsToCleanup, photoPathToCleanup);
      return NextResponse.json(
        {
          error:
            "No se encontró la fotografía del postulante en el almacenamiento. Vuelve a intentarlo.",
        },
        { status: 400 }
      );
    }

    if (photoBlob.size <= 0 || photoBlob.size > maxPhotoBytes) {
      await cleanupUploadedFiles(supabase, pathsToCleanup, photoPathToCleanup);
      return NextResponse.json(
        {
          error:
            "La fotografía del postulante tiene un tamaño inválido o excede el límite de 5 MB.",
        },
        { status: 400 }
      );
    }

    const photoHeaderBytes = new Uint8Array(
      await photoBlob.slice(0, 16).arrayBuffer()
    );
    const detectedMime = detectImageMimeType(photoHeaderBytes);
    if (!detectedMime || detectedMime !== tokenPayload.photo.mimeType) {
      await cleanupUploadedFiles(supabase, pathsToCleanup, photoPathToCleanup);
      return NextResponse.json(
        {
          error:
            "El archivo de fotografía no corresponde a una imagen válida (JPG, JPEG, PNG o WEBP).",
        },
        { status: 400 }
      );
    }

    // Verificar existencia real, tamaño y cabecera %PDF- de cada archivo subido
    const verifiedDocuments: Array<{
      document_type: string;
      file_name: string;
      storage_path: string;
      mime_type: string;
      file_size: number;
    }> = [];

    for (const fileMeta of tokenPayload.files) {
      const { data: blob, error: downloadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .download(fileMeta.storagePath);

      if (downloadError || !blob) {
        await cleanupUploadedFiles(supabase, pathsToCleanup, photoPathToCleanup);
        return NextResponse.json(
          {
            error: `No se encontró el documento "${fileMeta.fileName}" en el almacenamiento. Vuelve a intentarlo.`,
          },
          { status: 400 }
        );
      }

      if (blob.size <= 0 || blob.size > maxSizeBytes) {
        await cleanupUploadedFiles(supabase, pathsToCleanup, photoPathToCleanup);
        return NextResponse.json(
          {
            error: `El archivo "${fileMeta.fileName}" tiene un tamaño inválido o excede el límite permitido.`,
          },
          { status: 400 }
        );
      }

      const headerBytes = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
      if (!hasPdfMagicBytes(headerBytes)) {
        await cleanupUploadedFiles(supabase, pathsToCleanup, photoPathToCleanup);
        return NextResponse.json(
          {
            error: `El archivo "${fileMeta.fileName}" no corresponde a un documento PDF válido.`,
          },
          { status: 400 }
        );
      }

      verifiedDocuments.push({
        document_type: fileMeta.documentType,
        file_name: fileMeta.fileName,
        storage_path: fileMeta.storagePath,
        mime_type: "application/pdf",
        file_size: blob.size,
      });
    }

    // Construir lista de declaraciones aceptadas
    const declarations: Array<{
      requirement_code: RequirementCode;
      accepted: boolean;
    }> = [
      {
        requirement_code: "req_utn_student",
        accepted: generalRequirements.req_utn_student,
      },
      {
        requirement_code: "req_active_enrollment",
        accepted: generalRequirements.req_active_enrollment,
      },
      {
        requirement_code: "req_academic_status",
        accepted: generalRequirements.req_academic_status,
      },
      {
        requirement_code: "req_ieee_membership",
        accepted: generalRequirements.req_ieee_membership,
      },
      {
        requirement_code: "req_candidacy_summary",
        accepted: generalRequirements.req_candidacy_summary,
      },
      {
        requirement_code: "decl_truthful_info",
        accepted: finalDeclarations.decl_truthful_info,
      },
      {
        requirement_code: "decl_meets_requirements",
        accepted: finalDeclarations.decl_meets_requirements,
      },
      {
        requirement_code: "decl_data_privacy",
        accepted: finalDeclarations.decl_data_privacy,
      },
    ];

    if (isSeventhSemester(personalInfo.semester)) {
      declarations.push({
        requirement_code: "req_seventh_semester_commitment",
        accepted: Boolean(generalRequirements.req_seventh_semester_commitment),
      });
    }

    const isRama = isRamaEstudiantil(candidacy.organizationType);

    if (isRama) {
      declarations.push(
        {
          requirement_code: "req_presidential_activity",
          accepted: Boolean(candidacy.req_presidential_activity),
        },
        {
          requirement_code: "req_presidential_org_knowledge",
          accepted: Boolean(candidacy.req_presidential_org_knowledge),
        },
        {
          requirement_code: "req_utn_general_organ_knowledge",
          accepted: Boolean(candidacy.req_utn_general_organ_knowledge),
        }
      );
    }

    const presidentialExperience =
      isRama && candidacy.presidentialExperience
        ? {
            activity_name: candidacy.presidentialExperience.activityName.trim(),
            participation_role:
              candidacy.presidentialExperience.participationRole.trim(),
            participation_year: Number(
              candidacy.presidentialExperience.participationYear
            ),
            description: candidacy.presidentialExperience.description.trim(),
          }
        : null;

    const experiences: Array<{
      experience_type: string;
      title: string;
      organization_name: string | null;
      role_type: string | null;
      period_text: string;
      description: string;
    }> = [];

    if (isRama && candidacy.leadershipExperience) {
      experiences.push({
        experience_type: "leadership_organization",
        title: candidacy.leadershipExperience.title.trim(),
        organization_name:
          candidacy.leadershipExperience.organizationName.trim(),
        role_type: candidacy.leadershipExperience.roleType.trim(),
        period_text: String(candidacy.leadershipExperience.year),
        description: candidacy.leadershipExperience.description.trim(),
      });
    }

    if (isChapterOrGroupPresident(candidacy.organizationType, candidacy.position)) {
      if (candidacy.institutionalParticipation) {
        experiences.push({
          experience_type: "institutional_participation",
          title: candidacy.institutionalParticipation.title.trim(),
          organization_name: null,
          role_type: candidacy.institutionalParticipation.roleType.trim(),
          period_text: String(candidacy.institutionalParticipation.year),
          description: candidacy.institutionalParticipation.description.trim(),
        });
      }
      if (candidacy.institutionalRepresentation) {
        experiences.push({
          experience_type: "institutional_representation",
          title: candidacy.institutionalRepresentation.title.trim(),
          organization_name:
            candidacy.institutionalRepresentation.organizationName.trim(),
          role_type: null,
          period_text: candidacy.institutionalRepresentation.periodText.trim(),
          description: candidacy.institutionalRepresentation.description.trim(),
        });
      }
    }

    // Registrar todo en una transacción atómica PostgreSQL
    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "submit_candidacy",
      {
        p_candidacy_id: tokenPayload.candidacyId,
        p_idempotency_key: idempotencyKey,
        p_candidate: {
          first_name: personalInfo.firstName,
          last_name: personalInfo.lastName,
          identification_number: personalInfo.identificationNumber,
          institutional_email: personalInfo.institutionalEmail,
          phone: normalizePhone(personalInfo.phone),
          career: personalInfo.career,
          semester: personalInfo.semester,
          photo_path: photoPathToCleanup,
          ieee_membership_start_date: candidacy.ieeeMembershipStartDate,
        },
        p_candidacy: {
          organization_type: candidacy.organizationType,
          organization: candidacy.organization,
          position: candidacy.position,
        },
        p_declarations: declarations,
        p_documents: verifiedDocuments,
        p_presidential_experience: presidentialExperience,
        p_experiences: experiences,
      }
    );

    if (rpcError) {
      console.error("Error en submit_candidacy RPC:", rpcError.message);
      await cleanupUploadedFiles(supabase, pathsToCleanup, photoPathToCleanup);

      if (
        rpcError.code === "23505" ||
        rpcError.message?.toLowerCase().includes("duplicate") ||
        rpcError.message?.toLowerCase().includes("unique")
      ) {
        return NextResponse.json(
          {
            error:
              "Ya existe una candidatura registrada asociada a tus datos. Cada estudiante puede registrar una sola candidatura.",
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        {
          error:
            "No fue posible registrar tu candidatura en la base de datos. Intenta nuevamente.",
        },
        { status: 500 }
      );
    }

    const result = rpcResult as {
      candidacyId: string;
      uniqueCode: string;
      candidateName: string;
      organization: string;
      position: string;
      submittedAt: string;
    };

    return NextResponse.json({
      confirmation: {
        candidacyId: result.candidacyId,
        uniqueCode: result.uniqueCode,
        candidateName: result.candidateName,
        organization: result.organization,
        position: result.position,
        submittedAt: result.submittedAt,
      },
    });
  } catch (error) {
    console.error("Error en /api/candidaturas/finalize:", error);
    await cleanupUploadedFiles(supabase, pathsToCleanup, photoPathToCleanup);
    return NextResponse.json(
      { error: "Ocurrió un error inesperado al finalizar tu candidatura." },
      { status: 500 }
    );
  }
}
