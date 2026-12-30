import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseServiceEnv } from "./env";

/**
 * Cliente privilegiado con service_role.
 * EXCLUSIVO del servidor (Route Handlers / Server Actions).
 * Nunca importar este archivo desde componentes cliente.
 */
export function createAdminSupabaseClient() {
  const { url, serviceRoleKey } = getSupabaseServiceEnv();
  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
