export function isSupabasePublicConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    isSupabasePublicConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export function getSupabasePublicEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    throw new Error(
      "Supabase no está configurado. Define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local."
    );
  }

  return { url, anonKey };
}

export function getSupabaseServiceEnv() {
  const { url } = getSupabasePublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!serviceRoleKey) {
    throw new Error(
      "Falta SUPABASE_SERVICE_ROLE_KEY en el servidor. Configura la variable de entorno en .env.local o Vercel."
    );
  }

  return { url, serviceRoleKey };
}

export function getMaxDocumentSizeBytes(): number {
  const raw = process.env.MAX_DOCUMENT_SIZE_BYTES?.trim();
  const parsed = raw ? Number(raw) : NaN;
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.floor(parsed);
  }
  return 5 * 1024 * 1024; // 5 MB por defecto
}

export function getPublicMaxDocumentSizeMb(): number {
  const raw = process.env.NEXT_PUBLIC_MAX_DOCUMENT_SIZE_MB?.trim();
  const parsed = raw ? Number(raw) : NaN;
  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed;
  }
  return 5;
}

export function getMaxPhotoSizeBytes(): number {
  return 5 * 1024 * 1024; // 5 MB máximo para fotografías
}

export const MAX_PHOTO_SIZE_MB = 5;

export const STORAGE_BUCKET = "candidacy-documents";
export const PHOTO_STORAGE_BUCKET = "candidate-photos";
