import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function DistributionChart({
  title,
  description,
  items,
  emptyText = "Aún no existen candidaturas registradas.",
  barColorClass = "bg-[#00629B]",
}: {
  title: string;
  description: string;
  items: Array<{ label: string; value: number }>;
  emptyText?: string;
  barColorClass?: string;
}) {
  const max = items.reduce((acc, item) => Math.max(acc, item.value), 0);

  return (
    <Card className="bg-white">
      <CardHeader className="pb-4">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {items.length === 0 || max === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{emptyText}</p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => {
              const pct = Math.max(4, Math.round((item.value / max) * 100));
              return (
                <li key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium text-slate-700">
                      {item.label}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-slate-900">
                      {item.value}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${barColorClass}`}
                      style={{ width: `${pct}%` }}
                      role="img"
                      aria-label={`${item.label}: ${item.value}`}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
