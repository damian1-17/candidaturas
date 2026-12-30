import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/env";
import { isValidEcuadorianCedula } from "@/lib/validations/ecuador-id";

const checkSchema = z.object({
  identificationNumber: z.string().trim().refine(isValidEcuadorianCedula),
  institutionalEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .refine((v) => v.endsWith("@utn.edu.ec")),
});

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { checked: false, configured: false },
      { status: 200 }
    );
  }

  try {
    const body = await request.json();
    const parsed = checkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos para verificación." },
        { status: 400 }
      );
    }

    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("candidates")
      .select("id")
      .or(
        `identification_number.eq.${parsed.data.identificationNumber},institutional_email.eq.${parsed.data.institutionalEmail}`
      )
      .limit(1);

    if (error) {
      return NextResponse.json({ checked: false }, { status: 200 });
    }

    return NextResponse.json({
      checked: true,
      configured: true,
      exists: Array.isArray(data) && data.length > 0,
    });
  } catch {
    return NextResponse.json({ checked: false }, { status: 200 });
  }
}
