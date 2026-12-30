import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  isSupabaseAdminConfigured,
  PHOTO_STORAGE_BUCKET,
} from "@/lib/supabase/env";

export async function GET(
  _request: Request,
  context: { params: Promise<{ candidateId: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "No autorizado para visualizar fotografías privadas." },
      { status: 401 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Configuración de servidor incompleta (service_role)." },
      { status: 503 }
    );
  }

  const { candidateId } = await context.params;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      candidateId
    )
  ) {
    return NextResponse.json(
      { error: "Identificador de postulante inválido." },
      { status: 400 }
    );
  }

  const supabaseAdmin = createAdminSupabaseClient();
  const { data: candidate, error: candError } = await supabaseAdmin
    .from("candidates")
    .select("id, photo_path")
    .eq("id", candidateId)
    .maybeSingle();

  if (candError || !candidate || !candidate.photo_path) {
    return NextResponse.json(
      { error: "Fotografía no encontrada." },
      { status: 404 }
    );
  }

  const { data: signed, error: signError } = await supabaseAdmin.storage
    .from(PHOTO_STORAGE_BUCKET)
    .createSignedUrl(candidate.photo_path, 120);

  if (signError || !signed?.signedUrl) {
    console.error("Error firmando URL de fotografía:", signError?.message);
    return NextResponse.json(
      { error: "No fue posible generar el enlace temporal a la fotografía." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      url: signed.signedUrl,
      expiresIn: 120,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
