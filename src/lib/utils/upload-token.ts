import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import type { DocumentType } from "@/config/candidacy";
import type { AllowedPhotoMimeType } from "@/lib/utils/image";

export interface UploadTokenPayload {
  candidacyId: string;
  idempotencyKey: string;
  identificationNumber: string;
  institutionalEmail: string;
  photo: {
    storagePath: string;
    mimeType: AllowedPhotoMimeType;
    size: number;
  };
  files: Array<{
    documentType: DocumentType;
    fileName: string;
    storagePath: string;
    size: number;
  }>;
  exp: number;
}

function getSigningSecret(): string {
  const explicit = process.env.UPLOAD_TOKEN_SECRET?.trim();
  if (explicit && explicit.length >= 16) {
    return explicit;
  }

  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceRole) {
    throw new Error("No hay secreto disponible para firmar tokens de carga.");
  }

  return createHash("sha256")
    .update(`ieee-utn-2027-upload-token:${serviceRole}`)
    .digest("hex");
}

function sign(encodedPayload: string): string {
  return createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createUploadToken(
  payload: Omit<UploadTokenPayload, "exp">,
  ttlSeconds = 900
): string {
  const fullPayload: UploadTokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString(
    "base64url"
  );
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifyUploadToken(token: string): UploadTokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSignature = sign(encoded);
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as UploadTokenPayload;

    if (
      !parsed ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
