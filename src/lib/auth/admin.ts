import "server-only";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabasePublicConfigured } from "@/lib/supabase/env";
import type { AdministratorProfile } from "@/types/candidacy";

export async function getCurrentAdmin(): Promise<AdministratorProfile | null> {
  if (!isSupabasePublicConfigured()) return null;

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: admin, error: adminError } = await supabase
    .from("administrators")
    .select("id, full_name, email, role, active, created_at")
    .eq("id", user.id)
    .eq("active", true)
    .maybeSingle();

  if (adminError || !admin) return null;
  return admin as AdministratorProfile;
}

export async function requireAdmin(): Promise<AdministratorProfile> {
  if (!isSupabasePublicConfigured()) {
    redirect("/admin/login?setup=required");
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login?error=unauthorized");
  }
  return admin;
}
