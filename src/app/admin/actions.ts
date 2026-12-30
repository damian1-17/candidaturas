"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  isSupabaseAdminConfigured,
  isSupabasePublicConfigured,
  PHOTO_STORAGE_BUCKET,
  STORAGE_BUCKET,
} from "@/lib/supabase/env";
import { getCurrentAdmin } from "@/lib/auth/admin";
import {
  adminLoginSchema,
  deleteCandidacySchema,
  toggleDocumentVerifiedSchema,
  updateStatusSchema,
} from "@/lib/validations/admin";
import {
  periodConfigSchema,
  togglePeriodSchema,
} from "@/lib/validations/period";
import { guayaquilLocalToUtcIso } from "@/lib/period/utils";

export interface ActionResult {
  ok: boolean;
  error?: string;
  warning?: string;
}

export async function loginAdminAction(input: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  if (!isSupabasePublicConfigured()) {
    return {
      ok: false,
      error:
        "Supabase no está configurado. Define las variables de entorno en .env.local o Vercel.",
    };
  }

  const parsed = adminLoginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Credenciales inválidas.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      error: "Correo electrónico o contraseña incorrectos.",
    };
  }

  const { data: admin, error: adminError } = await supabase
    .from("administrators")
    .select("id, active")
    .eq("id", data.user.id)
    .eq("active", true)
    .maybeSingle();

  if (adminError || !admin) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error:
        "Tu cuenta no está autorizada para acceder al panel administrativo.",
    };
  }

  return { ok: true };
}

export async function logoutAdminAction(): Promise<void> {
  if (isSupabasePublicConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function updateCandidacyStatusAction(input: {
  candidacyId: string;
  newStatus: string;
  observation?: string;
}): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: "Sesión expirada o no autorizada." };
  }

  const parsed = updateStatusSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Revisa el estado y la observación ingresada.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.rpc("update_candidacy_status", {
    p_candidacy_id: parsed.data.candidacyId,
    p_new_status: parsed.data.newStatus,
    p_observation: parsed.data.observation || null,
  });

  if (error) {
    console.error("Error actualizando estado:", error.message);
    return {
      ok: false,
      error:
        error.message || "No fue posible actualizar el estado de la candidatura.",
    };
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/candidaturas");
  revalidatePath(`/admin/candidaturas/${parsed.data.candidacyId}`);

  return { ok: true };
}

export async function toggleDocumentVerifiedAction(input: {
  documentId: string;
  candidacyId: string;
  verified: boolean;
}): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: "Sesión expirada o no autorizada." };
  }

  const parsed = toggleDocumentVerifiedSchema.safeParse({
    documentId: input.documentId,
    verified: input.verified,
  });

  if (!parsed.success) {
    return { ok: false, error: "Datos inválidos para verificar el documento." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("documents")
    .update({
      verified: parsed.data.verified,
      verified_at: parsed.data.verified ? new Date().toISOString() : null,
      verified_by: parsed.data.verified ? admin.id : null,
    })
    .eq("id", parsed.data.documentId);

  if (error) {
    console.error("Error verificando documento:", error.message);
    return {
      ok: false,
      error: "No fue posible actualizar la verificación del documento.",
    };
  }

  revalidatePath(`/admin/candidaturas/${input.candidacyId}`);
  return { ok: true };
}

export async function deleteCandidacyAction(input: {
  candidacyId: string;
  reason: string;
}): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: "Sesión expirada o no autorizada." };
  }

  if (admin.role !== "super_admin") {
    return {
      ok: false,
      error:
        "No tienes permisos para eliminar candidaturas. Esta acción está restringida al rol super_admin.",
    };
  }

  const parsed = deleteCandidacySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Debes indicar un motivo válido para eliminar la candidatura.",
    };
  }

  // Ejecutar la eliminación transaccional y el registro de auditoría usando
  // la sesión autenticada del super_admin para respetar auth.uid() y RLS.
  const supabase = await createServerSupabaseClient();
  const { data: rpcResult, error: rpcError } = await supabase.rpc(
    "delete_candidacy_with_audit",
    {
      p_candidacy_id: parsed.data.candidacyId,
      p_reason: parsed.data.reason,
    }
  );

  if (rpcError) {
    console.error("Error eliminando candidatura:", rpcError.message);
    return {
      ok: false,
      error:
        rpcError.code === "42501"
          ? "No tienes permisos para eliminar candidaturas."
          : rpcError.code === "P0002"
            ? "La candidatura ya fue eliminada o no existe."
            : rpcError.message || "No fue posible eliminar la candidatura.",
    };
  }

  // Limpiar archivos asociados en Supabase Storage (solo desde el servidor)
  const deleted = rpcResult as {
    documentPaths?: string[];
    photoPath?: string | null;
  } | null;

  const docPaths = Array.isArray(deleted?.documentPaths)
    ? deleted.documentPaths.filter((p): p is string => Boolean(p))
    : [];
  const photoPath = deleted?.photoPath ?? null;

  let warning: string | undefined;

  if ((docPaths.length > 0 || photoPath) && isSupabaseAdminConfigured()) {
    const supabaseAdmin = createAdminSupabaseClient();
    const cleanupErrors: string[] = [];

    if (docPaths.length > 0) {
      const { error: docRemoveErr } = await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .remove(docPaths);
      if (docRemoveErr) {
        console.error(
          "Error eliminando documentos en Storage:",
          docRemoveErr.message
        );
        cleanupErrors.push("documentos PDF");
      }
    }

    if (photoPath) {
      const { error: photoRemoveErr } = await supabaseAdmin.storage
        .from(PHOTO_STORAGE_BUCKET)
        .remove([photoPath]);
      if (photoRemoveErr) {
        console.error(
          "Error eliminando fotografía en Storage:",
          photoRemoveErr.message
        );
        cleanupErrors.push("fotografía");
      }
    }

    if (cleanupErrors.length > 0) {
      warning = `La candidatura se eliminó y auditó correctamente, pero quedó pendiente la limpieza de: ${cleanupErrors.join(" y ")}.`;
    }
  } else if ((docPaths.length > 0 || photoPath) && !isSupabaseAdminConfigured()) {
    warning =
      "La candidatura se eliminó de la base de datos, pero no se pudo limpiar Storage por falta de SUPABASE_SERVICE_ROLE_KEY.";
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/candidaturas");
  revalidatePath(`/admin/candidaturas/${parsed.data.candidacyId}`);

  return { ok: true, warning };
}

export async function saveCandidacyPeriodAction(input: {
  openDate: string;
  openTime: string;
  closeDate: string;
  closeTime: string;
  isEnabled: boolean;
  note?: string;
}): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: "Sesión expirada o no autorizada." };
  }

  if (admin.role !== "super_admin") {
    return {
      ok: false,
      error:
        "No tienes permisos para modificar el período de candidaturas. Esta acción está restringida al rol super_admin.",
    };
  }

  const parsed = periodConfigSchema.safeParse({
    openDate: input.openDate,
    openTime: input.openTime,
    closeDate: input.closeDate,
    closeTime: input.closeTime,
    timezone: "America/Guayaquil",
    isEnabled: input.isEnabled,
    note: input.note ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Revisa las fechas y horarios ingresados.",
    };
  }

  const opensAtIso = guayaquilLocalToUtcIso(
    parsed.data.openDate,
    parsed.data.openTime
  );
  const closesAtIso = guayaquilLocalToUtcIso(
    parsed.data.closeDate,
    parsed.data.closeTime
  );

  if (!opensAtIso || !closesAtIso) {
    return {
      ok: false,
      error: "Las fechas u horarios proporcionados no son válidos.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.rpc("upsert_candidacy_period", {
    p_opens_at: opensAtIso,
    p_closes_at: closesAtIso,
    p_is_enabled: parsed.data.isEnabled,
    p_note: parsed.data.note || null,
  });

  if (error) {
    console.error("Error guardando período de candidaturas:", error.message);
    return {
      ok: false,
      error:
        error.code === "42501"
          ? "No tienes permisos para configurar el período."
          : error.message || "No fue posible guardar la configuración del período.",
    };
  }

  revalidatePath("/");
  revalidatePath("/candidatura");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/periodo");

  return { ok: true };
}

export async function toggleCandidacyPeriodAction(input: {
  isEnabled: boolean;
  note?: string;
}): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: "Sesión expirada o no autorizada." };
  }

  if (admin.role !== "super_admin") {
    return {
      ok: false,
      error:
        "No tienes permisos para suspender o activar el período de candidaturas. Esta acción está restringida al rol super_admin.",
    };
  }

  const parsed = togglePeriodSchema.safeParse({
    isEnabled: input.isEnabled,
    note: input.note ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Datos inválidos.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.rpc("toggle_candidacy_period_enabled", {
    p_is_enabled: parsed.data.isEnabled,
    p_note: parsed.data.note || null,
  });

  if (error) {
    console.error("Error cambiando estado del período:", error.message);
    return {
      ok: false,
      error:
        error.code === "42501"
          ? "No tienes permisos para modificar el estado del período."
          : error.message || "No fue posible actualizar el estado del período.",
    };
  }

  revalidatePath("/");
  revalidatePath("/candidatura");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/periodo");

  return { ok: true };
}
