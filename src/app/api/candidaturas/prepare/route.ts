import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  getMaxDocumentSizeBytes,
  getMaxPhotoSizeBytes,
  isSupabaseAdminConfigured,
  PHOTO_STORAGE_BUCKET,
  STORAGE_BUCKET,
} from "@/lib/supabase/env";
import {
  prepareSubmissionSchema,
  validateRequiredFileList,
} from "@/lib/validations/candidacy";
import {
  isAllowedPhotoMimeType,
  PHOTO_MIME_TO_EXTENSION,
} from "@/lib/utils/image";
import { sanitizePdfFileName } from "@/lib/utils/pdf";
import { createUploadToken } from "@/lib/utils/upload-token";
import { assertCandidacyPeriodOpen } from "@/lib/period/server";

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "El servidor aún no tiene configuradas las credenciales de Supabase (.env.local / Vercel). Revisa la guía de despliegue para habilitar el registro real.",
      },
      { status: 503 }
    );
  }

  try {
    // Validar período oficial en el servidor usando la hora UTC de PostgreSQL
    const periodCheck = await assertCandidacyPeriodOpen();
    if (!periodCheck.ok) {
      return NextResponse.json(
        { error: periodCheck.error, periodStatus: periodCheck.snapshot.status },
        { status: periodCheck.statusCode }
      );
    }

    const rawBody = await request.json();
    const parsed = prepareSubmissionSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Revisa los campos del formulario antes de continuar.",
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const { personalInfo, candidacy, idempotencyKey, photo, files } =
      parsed.data;
    const maxSizeBytes = getMaxDocumentSizeBytes();
    const maxPhotoBytes = getMaxPhotoSizeBytes();

    if (!isAllowedPhotoMimeType(photo.mimeType) || photo.size > maxPhotoBytes) {
      return NextResponse.json(
        {
          error:
            "La fotografía debe ser JPG, JPEG, PNG o WEBP y no superar los 5 MB.",
        },
        { status: 400 }
      );
    }

    const fileValidation = validateRequiredFileList({
      semester: personalInfo.semester,
      organizationType: candidacy.organizationType,
      position: candidacy.position,
      files,
      maxSizeBytes,
    });

    if (!fileValidation.ok) {
      return NextResponse.json(
        {
          error: fileValidation.message,
          missingDocuments: fileValidation.missing,
        },
        { status: 400 }
      );
    }

    const supabase = createAdminSupabaseClient();

    // Idempotencia: si esta solicitud ya se registró previamente, devolver confirmación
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
        alreadySubmitted: true,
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

    // Verificar duplicado por cédula o correo institucional
    const { data: duplicateCandidate, error: dupError } = await supabase
      .from("candidates")
      .select("id")
      .or(
        `identification_number.eq.${personalInfo.identificationNumber},institutional_email.eq.${personalInfo.institutionalEmail}`
      )
      .limit(1);

    if (dupError) {
      console.error("Error verificando duplicados:", dupError.message);
      return NextResponse.json(
        { error: "No fue posible verificar tus datos en la base de datos." },
        { status: 500 }
      );
    }

    if (Array.isArray(duplicateCandidate) && duplicateCandidate.length > 0) {
      return NextResponse.json(
        {
          error:
            "Ya existe una candidatura registrada asociada a esta cédula o correo institucional. Cada estudiante puede registrar una sola candidatura.",
        },
        { status: 409 }
      );
    }

    const candidacyId = randomUUID();
    const photoExtension = PHOTO_MIME_TO_EXTENSION[photo.mimeType];
    const photoStoragePath = `${candidacyId}/profile.${photoExtension}`;

    const { data: signedPhotoData, error: signedPhotoError } =
      await supabase.storage
        .from(PHOTO_STORAGE_BUCKET)
        .createSignedUploadUrl(photoStoragePath, { upsert: true });

    if (signedPhotoError || !signedPhotoData) {
      console.error(
        "Error generando URL firmada para fotografía:",
        signedPhotoError?.message
      );
      return NextResponse.json(
        {
          error:
            "No se pudo preparar la carga segura de la fotografía. Verifica que el bucket privado 'candidate-photos' exista en Supabase Storage.",
        },
        { status: 500 }
      );
    }

    const tokenFiles: Array<{
      documentType: (typeof files)[number]["documentType"];
      fileName: string;
      storagePath: string;
      size: number;
    }> = [];
    const uploads: Array<{
      documentType: (typeof files)[number]["documentType"];
      storagePath: string;
      signedUrl: string;
      token: string;
    }> = [];

    for (const file of files) {
      const safeFileName = sanitizePdfFileName(file.fileName);
      const storagePath = `candidacies/${candidacyId}/${file.documentType}.pdf`;

      const { data: signedData, error: signedError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .createSignedUploadUrl(storagePath, { upsert: true });

      if (signedError || !signedData) {
        console.error(
          "Error generando URL de carga firmada:",
          signedError?.message
        );
        return NextResponse.json(
          {
            error:
              "No se pudo preparar la carga segura de documentos. Verifica que el bucket privado 'candidacy-documents' exista en Supabase Storage.",
          },
          { status: 500 }
        );
      }

      tokenFiles.push({
        documentType: file.documentType,
        fileName: safeFileName,
        storagePath,
        size: file.size,
      });

      uploads.push({
        documentType: file.documentType,
        storagePath,
        signedUrl: signedData.signedUrl,
        token: signedData.token,
      });
    }

    const uploadToken = createUploadToken({
      candidacyId,
      idempotencyKey,
      identificationNumber: personalInfo.identificationNumber,
      institutionalEmail: personalInfo.institutionalEmail,
      photo: {
        storagePath: photoStoragePath,
        mimeType: photo.mimeType,
        size: photo.size,
      },
      files: tokenFiles,
    });

    return NextResponse.json({
      alreadySubmitted: false,
      candidacyId,
      uploadToken,
      photoUpload: {
        storagePath: photoStoragePath,
        signedUrl: signedPhotoData.signedUrl,
        token: signedPhotoData.token,
        mimeType: photo.mimeType,
      },
      uploads,
    });
  } catch (error) {
    console.error("Error en /api/candidaturas/prepare:", error);
    return NextResponse.json(
      { error: "Ocurrió un error inesperado al preparar tu candidatura." },
      { status: 500 }
    );
  }
}
