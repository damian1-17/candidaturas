export const PERIOD_TIMEZONE = "America/Guayaquil";

export type PeriodStatus =
  | "unconfigured"
  | "upcoming"
  | "active"
  | "closed"
  | "suspended";

export interface PublicPeriodSnapshot {
  configured: boolean;
  id: string | null;
  opensAt: string | null;
  closesAt: string | null;
  timezone: string;
  isEnabled: boolean;
  updatedAt: string | null;
  serverNow: string;
  status: PeriodStatus;
}

export const PERIOD_STATUS_CONFIG: Record<
  PeriodStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  unconfigured: {
    label: "Sin configurar",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
    dotClass: "bg-slate-500",
  },
  upcoming: {
    label: "Próxima apertura",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    dotClass: "bg-sky-600",
  },
  active: {
    label: "Período activo",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dotClass: "bg-emerald-600",
  },
  closed: {
    label: "Período finalizado",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    dotClass: "bg-rose-600",
  },
  suspended: {
    label: "Período suspendido",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
  },
};

export function computePeriodStatus(params: {
  configured: boolean;
  opensAt: string | null;
  closesAt: string | null;
  isEnabled: boolean;
  nowMs: number;
}): PeriodStatus {
  if (!params.configured || !params.opensAt || !params.closesAt) {
    return "unconfigured";
  }

  if (!params.isEnabled) {
    return "suspended";
  }

  const opensMs = Date.parse(params.opensAt);
  const closesMs = Date.parse(params.closesAt);
  if (Number.isNaN(opensMs) || Number.isNaN(closesMs)) {
    return "unconfigured";
  }

  if (params.nowMs < opensMs) {
    return "upcoming";
  }

  if (params.nowMs >= closesMs) {
    return "closed";
  }

  return "active";
}

export function getCountdownParts(targetIso: string | null, nowMs: number) {
  if (!targetIso) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };
  }
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };
  }

  const totalMs = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(totalMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, totalMs };
}

/**
 * Convierte fecha (YYYY-MM-DD) y hora (HH:mm) en zona America/Guayaquil (UTC-05:00 fijo,
 * Ecuador continental no aplica horario de verano) a cadena ISO en UTC.
 */
export function guayaquilLocalToUtcIso(
  dateStr: string,
  timeStr: string
): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return null;

  const isoCandidate = `${dateStr}T${timeStr}:00-05:00`;
  const parsed = new Date(isoCandidate);
  if (Number.isNaN(parsed.getTime())) return null;

  // Verificar que la fecha no haya hecho rollover (ej. 2027-02-30)
  const back = utcIsoToGuayaquilParts(parsed.toISOString());
  if (back.date !== dateStr || back.time !== timeStr) {
    return null;
  }

  return parsed.toISOString();
}

export function utcIsoToGuayaquilParts(iso: string): {
  date: string;
  time: string;
} {
  const dateObj = new Date(iso);
  if (Number.isNaN(dateObj.getTime())) {
    return { date: "", time: "" };
  }

  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: PERIOD_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(dateObj);
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }

  const hour = map.hour === "24" ? "00" : (map.hour ?? "00");
  return {
    date: `${map.year}-${map.month}-${map.day}`,
    time: `${hour}:${map.minute ?? "00"}`,
  };
}

export function formatGuayaquilDateTime(iso: string | null): string {
  if (!iso) return "—";
  const dateObj = new Date(iso);
  if (Number.isNaN(dateObj.getTime())) return "—";

  const formatted = new Intl.DateTimeFormat("es-EC", {
    timeZone: PERIOD_TIMEZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(dateObj);

  return `${formatted} (America/Guayaquil)`;
}

export function getPeriodBlockMessage(status: PeriodStatus, snapshot: PublicPeriodSnapshot): string {
  switch (status) {
    case "upcoming":
      return `El período de candidaturas aún no ha iniciado. Las inscripciones abrirán el ${formatGuayaquilDateTime(snapshot.opensAt)}.`;
    case "closed":
      return `El período de candidaturas ha finalizado el ${formatGuayaquilDateTime(snapshot.closesAt)}. No se aceptan nuevas inscripciones.`;
    case "suspended":
      return "La recepción de candidaturas se encuentra temporalmente suspendida por la Comisión Electoral.";
    case "unconfigured":
    default:
      return "El período oficial de candidaturas aún no ha sido configurado por la Comisión Electoral.";
  }
}

export function pad2(num: number): string {
  return String(Math.max(0, Math.floor(num))).padStart(2, "0");
}
