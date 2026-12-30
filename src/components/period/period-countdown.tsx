"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Lock,
  PauseCircle,
} from "lucide-react";
import {
  computePeriodStatus,
  formatGuayaquilDateTime,
  getCountdownParts,
  pad2,
  PERIOD_STATUS_CONFIG,
  type PeriodStatus,
  type PublicPeriodSnapshot,
} from "@/lib/period/utils";
import { INSTITUTIONAL_EASE } from "@/components/ui/motion";
import { cn } from "@/lib/utils";

const POLL_INTERVAL_MS = 30_000;

function CountdownDigit({
  value,
  label,
  compact,
  boxClass,
}: {
  value: string;
  label: string;
  compact: boolean;
  boxClass: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-xl border px-2 py-2.5 shadow-2xs sm:min-w-[82px] sm:px-3.5 sm:py-3",
        boxClass
      )}
    >
      <div className="relative flex h-[1.2em] w-full items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.22, ease: INSTITUTIONAL_EASE }}
            className={cn(
              "font-mono font-bold tabular-nums leading-none tracking-tight",
              compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-[2rem]"
            )}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </span>
    </div>
  );
}

export function PeriodCountdown({
  initialSnapshot,
  compact = false,
  onStatusChange,
  className,
}: {
  initialSnapshot: PublicPeriodSnapshot;
  compact?: boolean;
  onStatusChange?: (status: PeriodStatus, snapshot: PublicPeriodSnapshot) => void;
  className?: string;
}) {
  const [snapshot, setSnapshot] = useState<PublicPeriodSnapshot>(initialSnapshot);
  const offsetRef = useRef<number>(
    Date.parse(initialSnapshot.serverNow) - Date.now()
  );
  const [nowMs, setNowMs] = useState<number>(() =>
    Date.parse(initialSnapshot.serverNow)
  );
  const [mounted, setMounted] = useState(false);
  const lastStatusRef = useRef<PeriodStatus>(initialSnapshot.status);
  const onStatusChangeRef = useRef(onStatusChange);

  useEffect(() => {
    onStatusChangeRef.current = onStatusChange;
  }, [onStatusChange]);

  useEffect(() => {
    setSnapshot(initialSnapshot);
    const serverMs = Date.parse(initialSnapshot.serverNow);
    if (!Number.isNaN(serverMs)) {
      offsetRef.current = serverMs - Date.now();
      setNowMs(serverMs);
    }
  }, [initialSnapshot]);

  const refreshFromServer = useCallback(async () => {
    try {
      const res = await fetch("/api/periodo", { cache: "no-store" });
      if (!res.ok) return;
      const next = (await res.json()) as PublicPeriodSnapshot;
      const serverMs = Date.parse(next.serverNow);
      if (!Number.isNaN(serverMs)) {
        offsetRef.current = serverMs - Date.now();
        setNowMs(serverMs);
      }
      setSnapshot(next);
    } catch {
      // Mantener último estado válido si hay microcorte de red
    }
  }, []);

  useEffect(() => {
    setMounted(true);

    const tick = window.setInterval(() => {
      setNowMs(Date.now() + offsetRef.current);
    }, 1000);

    const poll = window.setInterval(() => {
      void refreshFromServer();
    }, POLL_INTERVAL_MS);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void refreshFromServer();
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      window.clearInterval(tick);
      window.clearInterval(poll);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [refreshFromServer]);

  const status = computePeriodStatus({
    configured: snapshot.configured,
    opensAt: snapshot.opensAt,
    closesAt: snapshot.closesAt,
    isEnabled: snapshot.isEnabled,
    nowMs,
  });

  useEffect(() => {
    if (lastStatusRef.current !== status) {
      lastStatusRef.current = status;
      onStatusChangeRef.current?.(status, { ...snapshot, status });
      void refreshFromServer();
    }
  }, [status, snapshot, refreshFromServer]);

  const targetIso =
    status === "upcoming"
      ? snapshot.opensAt
      : status === "active"
        ? snapshot.closesAt
        : null;

  const countdown = getCountdownParts(targetIso, nowMs);
  const statusConfig = PERIOD_STATUS_CONFIG[status];

  const theme = (() => {
    switch (status) {
      case "active":
        return {
          wrapper: "border-[#00629B]/25 bg-white shadow-card-hover",
          headerBg: "bg-[#F2F7FB] border-b border-[#CCE2EF]",
          iconWrap: "bg-[#00629B] text-white",
          titleColor: "text-[#003554]",
          digitBox: "border-[#CCE2EF] bg-[#F7FAFD] text-[#003554]",
          headline: "¡El período de candidaturas está por finalizar!",
          subtitle: snapshot.closesAt
            ? `Cierre oficial: ${formatGuayaquilDateTime(snapshot.closesAt)}`
            : "Recepción de candidaturas habilitada.",
          Icon: Clock,
        };
      case "upcoming":
        return {
          wrapper: "border-sky-200 bg-white shadow-card-hover",
          headerBg: "bg-sky-50/80 border-b border-sky-200",
          iconWrap: "bg-sky-600 text-white",
          titleColor: "text-sky-950",
          digitBox: "border-sky-200 bg-sky-50/60 text-sky-950",
          headline: "Las inscripciones abrirán próximamente",
          subtitle: snapshot.opensAt
            ? `Apertura oficial: ${formatGuayaquilDateTime(snapshot.opensAt)}`
            : "Próximamente se habilitará el formulario.",
          Icon: CalendarClock,
        };
      case "suspended":
        return {
          wrapper: "border-amber-200 bg-white shadow-card",
          headerBg: "bg-amber-50/80 border-b border-amber-200",
          iconWrap: "bg-amber-600 text-white",
          titleColor: "text-amber-950",
          digitBox: "border-amber-200 bg-amber-50 text-amber-900",
          headline: "Recepción de candidaturas temporalmente suspendida",
          subtitle:
            "La Comisión Electoral ha suspendido temporalmente el registro de nuevas postulaciones.",
          Icon: PauseCircle,
        };
      case "closed":
        return {
          wrapper: "border-rose-200 bg-white shadow-card",
          headerBg: "bg-rose-50/80 border-b border-rose-200",
          iconWrap: "bg-rose-700 text-white",
          titleColor: "text-rose-950",
          digitBox: "border-slate-200 bg-slate-100 text-slate-400",
          headline: "El período de candidaturas ha finalizado",
          subtitle: snapshot.closesAt
            ? `Cerró el ${formatGuayaquilDateTime(snapshot.closesAt)}.`
            : "Ya no se admiten nuevas postulaciones.",
          Icon: Lock,
        };
      case "unconfigured":
      default:
        return {
          wrapper: "border-slate-200 bg-white shadow-card",
          headerBg: "bg-slate-50 border-b border-slate-200",
          iconWrap: "bg-slate-600 text-white",
          titleColor: "text-slate-800",
          digitBox: "border-slate-200 bg-slate-50 text-slate-500",
          headline: "Período de candidaturas pendiente de configuración",
          subtitle:
            "La Comisión Electoral aún no ha publicado las fechas oficiales de apertura y cierre.",
          Icon: CalendarClock,
        };
    }
  })();

  const Icon = theme.Icon;
  const showDigits =
    status === "active" || status === "upcoming" || status === "closed";

  const units = [
    { value: mounted ? pad2(countdown.days) : "--", label: "Días" },
    { value: mounted ? pad2(countdown.hours) : "--", label: "Horas" },
    { value: mounted ? pad2(countdown.minutes) : "--", label: "Minutos" },
    { value: mounted ? pad2(countdown.seconds) : "--", label: "Segundos" },
  ];

  return (
    <section
      aria-label="Estado del período de candidaturas"
      className={cn(
        "overflow-hidden rounded-2xl border transition-colors",
        theme.wrapper,
        className
      )}
    >
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6",
          theme.headerBg
        )}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-2xs",
              theme.iconWrap
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
          <h2
            className={cn(
              compact
                ? "text-sm font-semibold"
                : "text-sm font-semibold sm:text-base",
              theme.titleColor
            )}
          >
            {theme.headline}
          </h2>
        </div>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-medium whitespace-nowrap",
            statusConfig.badgeClass
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", statusConfig.dotClass)} />
          {statusConfig.label}
        </span>
      </div>

      <div className={cn("px-4 py-4 sm:px-6", !compact && "sm:py-6")}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-slate-700">
              {theme.subtitle}
            </p>
            {snapshot.configured && status === "active" && snapshot.opensAt && (
              <p className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Abierto desde el {formatGuayaquilDateTime(snapshot.opensAt)}
              </p>
            )}
            {snapshot.configured && status === "upcoming" && snapshot.closesAt && (
              <p className="text-xs text-slate-500">
                Cierre programado: {formatGuayaquilDateTime(snapshot.closesAt)}
              </p>
            )}
            {snapshot.configured &&
              status === "suspended" &&
              snapshot.opensAt &&
              snapshot.closesAt && (
                <p className="text-xs text-slate-500">
                  Ventana programada: {formatGuayaquilDateTime(snapshot.opensAt)}{" "}
                  – {formatGuayaquilDateTime(snapshot.closesAt)}
                </p>
              )}
          </div>

          {showDigits && (
            <div
              className="grid grid-cols-4 gap-2 sm:gap-3"
              role="timer"
              aria-live="off"
            >
              {units.map((unit) => (
                <CountdownDigit
                  key={unit.label}
                  value={status === "closed" ? "00" : unit.value}
                  label={unit.label}
                  compact={compact}
                  boxClass={theme.digitBox}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
