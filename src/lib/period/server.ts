import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabasePublicConfigured } from "@/lib/supabase/env";
import {
  computePeriodStatus,
  getPeriodBlockMessage,
  PERIOD_TIMEZONE,
  type PublicPeriodSnapshot,
} from "@/lib/period/utils";

interface RawPeriodRpc {
  configured: boolean;
  id: string | null;
  opensAt: string | null;
  closesAt: string | null;
  timezone: string;
  isEnabled: boolean;
  updatedAt: string | null;
  serverNow: string;
}

export interface PeriodAuditLogEntry {
  id: string;
  period_id: string;
  administrator_name: string;
  administrator_email: string;
  action: "created" | "updated" | "enabled" | "suspended";
  previous_opens_at: string | null;
  previous_closes_at: string | null;
  previous_is_enabled: boolean | null;
  new_opens_at: string;
  new_closes_at: string;
  new_is_enabled: boolean;
  timezone: string;
  note: string | null;
  created_at: string;
}

function unconfiguredSnapshot(): PublicPeriodSnapshot {
  return {
    configured: false,
    id: null,
    opensAt: null,
    closesAt: null,
    timezone: PERIOD_TIMEZONE,
    isEnabled: false,
    updatedAt: null,
    serverNow: new Date().toISOString(),
    status: "unconfigured",
  };
}

function mapRpcToSnapshot(raw: RawPeriodRpc | null): PublicPeriodSnapshot {
  if (!raw) return unconfiguredSnapshot();

  const serverNow = raw.serverNow || new Date().toISOString();
  const nowMs = Date.parse(serverNow);

  const status = computePeriodStatus({
    configured: Boolean(raw.configured),
    opensAt: raw.opensAt,
    closesAt: raw.closesAt,
    isEnabled: Boolean(raw.isEnabled),
    nowMs: Number.isNaN(nowMs) ? Date.now() : nowMs,
  });

  return {
    configured: Boolean(raw.configured),
    id: raw.id,
    opensAt: raw.opensAt,
    closesAt: raw.closesAt,
    timezone: raw.timezone || PERIOD_TIMEZONE,
    isEnabled: Boolean(raw.isEnabled),
    updatedAt: raw.updatedAt,
    serverNow,
    status,
  };
}

export async function getPublicPeriodSnapshot(): Promise<PublicPeriodSnapshot> {
  if (!isSupabasePublicConfigured()) {
    return unconfiguredSnapshot();
  }

  try {
    // Utiliza exclusivamente el cliente público (anon) para invocar la RPC pública
    // get_public_candidacy_period() sin emplear service_role.
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase.rpc("get_public_candidacy_period");
    if (error || !data) {
      return unconfiguredSnapshot();
    }

    return mapRpcToSnapshot(data as RawPeriodRpc);
  } catch {
    return unconfiguredSnapshot();
  }
}

/**
 * Validación autoritativa en el servidor usando la hora oficial UTC de PostgreSQL.
 */
export async function assertCandidacyPeriodOpen(): Promise<
  | { ok: true; snapshot: PublicPeriodSnapshot }
  | { ok: false; statusCode: number; error: string; snapshot: PublicPeriodSnapshot }
> {
  const snapshot = await getPublicPeriodSnapshot();

  if (snapshot.status === "active") {
    return { ok: true, snapshot };
  }

  return {
    ok: false,
    statusCode: 403,
    error: getPeriodBlockMessage(snapshot.status, snapshot),
    snapshot,
  };
}

export async function getAdminPeriodDetails(): Promise<{
  snapshot: PublicPeriodSnapshot;
  auditLogs: PeriodAuditLogEntry[];
}> {
  const supabase = await createServerSupabaseClient();

  const [periodRes, auditRes] = await Promise.all([
    supabase.rpc("get_public_candidacy_period"),
    supabase
      .from("candidacy_period_audit_log")
      .select(
        "id, period_id, administrator_name, administrator_email, action, previous_opens_at, previous_closes_at, previous_is_enabled, new_opens_at, new_closes_at, new_is_enabled, timezone, note, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const snapshot = periodRes.error
    ? unconfiguredSnapshot()
    : mapRpcToSnapshot(periodRes.data as RawPeriodRpc);

  const auditLogs = (
    auditRes.error || !auditRes.data ? [] : auditRes.data
  ) as PeriodAuditLogEntry[];

  return { snapshot, auditLogs };
}
