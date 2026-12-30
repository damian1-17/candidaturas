import { cn } from "@/lib/utils";
import { STATUS_CONFIG, type CandidacyStatus } from "@/config/candidacy";

export function StatusBadge({
  status,
  className,
}: {
  status: CandidacyStatus;
  className?: string;
}) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        config.badgeClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dotClass)} />
      {config.label}
    </span>
  );
}
