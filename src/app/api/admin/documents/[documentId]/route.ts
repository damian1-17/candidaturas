import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  isSupabaseAdminConfigured,
  STORAGE_BUCKET,
} from "@/lib/supabase/env";

export async function GET(
  request: Request,
  context: { params: Promise<{ documentId: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "No autorizado para acceder a documentos privados." },
      { status: 401 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Configuración de servidor incompleta (service_role)." },
      { status: 503 }
    );
  }

  const { documentId } = await context.params;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      documentId
    )
  ) {
    return NextResponse.json(
      { error: "Identificador de documento inválido." },
      { status: 400 }
    );
  }

  const url = new URL(request.url);
  const download = url.searchParams.get("download") === "1";

  const supabaseAdmin = createAdminSupabaseClient();
  const { data: doc, error: docError } = await supabaseAdmin
    .from("documents")
    .select("id, file_name, storage_path")
    .eq("id", documentId)
    .maybeSingle();

  if (docError || !doc) {
    return NextResponse.json(
      { error: "Documento no encontrado." },
      { status: 404 }
    );
  }

  const { data: signed, error: signError } = await supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(doc.storage_path, 120, {
      download: download ? doc.file_name : false,
    });

  if (signError || !signed?.signedUrl) {
    console.error("Error firmando URL privada:", signError?.message);
    return NextResponse.json(
      { error: "No fue posible generar el enlace temporal al documento." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      url: signed.signedUrl,
      fileName: doc.file_name,
      expiresIn: 120,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
