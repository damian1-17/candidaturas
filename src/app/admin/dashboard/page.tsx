import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileSearch,
  Layers,
  Users,
  XCircle,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { StatusBadge } from "@/components/admin/status-badge";
import { CandidatePhoto } from "@/components/admin/candidate-photo";
import { DistributionChart } from "@/components/dashboard/distribution-chart";
import { AnimatedNumber } from "@/components/ui/motion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/admin";
import { getDashboardStats } from "@/lib/admin/queries";
import { getPublicPeriodSnapshot } from "@/lib/period/server";
import {
  formatGuayaquilDateTime,
  PERIOD_STATUS_CONFIG,
} from "@/lib/period/utils";
import { formatDateTime } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard administrativo",
};

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const [stats, periodSnapshot] = await Promise.all([
    getDashboardStats(),
    getPublicPeriodSnapshot(),
  ]);

  const periodMeta = PERIOD_STATUS_CONFIG[periodSnapshot.status];

  const kpis = [
    {
      label: "Total de candidaturas",
      value: stats.total,
      icon: ClipboardList,
      tone: "text-[#00629B] bg-[#E6F1F7]",
    },
    {
      label: "Rama Estudiantil",
      value: stats.ramaEstudiantil,
      icon: Building2,
      tone: "text-sky-700 bg-sky-50",
    },
    {
      label: "Capítulos Técnicos",
      value: stats.capitulosTecnicos,
      icon: Layers,
      tone: "text-indigo-700 bg-indigo-50",
    },
    {
      label: "Grupos de Afinidad",
      value: stats.gruposAfinidad,
      icon: Users,
      tone: "text-teal-700 bg-teal-50",
    },
  ];

  const statusKpis = [
    {
      label: "Pendientes de revisión",
      value: stats.recibida,
      icon: Clock,
      tone: "text-sky-800 bg-sky-50/80 border-sky-200 hover:bg-sky-100/70",
      href: "/admin/candidaturas?status=recibida",
    },
    {
      label: "En revisión",
      value: stats.enRevision,
      icon: FileSearch,
      tone: "text-indigo-800 bg-indigo-50/80 border-indigo-200 hover:bg-indigo-100/70",
      href: "/admin/candidaturas?status=en_revision",
    },
    {
      label: "Observadas",
      value: stats.observada,
      icon: AlertTriangle,
      tone: "text-amber-800 bg-amber-50/80 border-amber-200 hover:bg-amber-100/70",
      href: "/admin/candidaturas?status=observada",
    },
    {
      label: "Aprobadas",
      value: stats.aprobada,
      icon: CheckCircle2,
      tone: "text-emerald-800 bg-emerald-50/80 border-emerald-200 hover:bg-emerald-100/70",
      href: "/admin/candidaturas?status=aprobada",
    },
    {
      label: "Rechazadas",
      value: stats.rechazada,
      icon: XCircle,
      tone: "text-rose-800 bg-rose-50/80 border-rose-200 hover:bg-rose-100/70",
      href: "/admin/candidaturas?status=rechazada",
    },
  ];

  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00629B]">
              Comisión Electoral · 2027
            </p>
            <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
              Dashboard electoral
            </h1>
            <p className="text-sm text-slate-600">
              Resumen en tiempo real de las postulaciones registradas en
              PostgreSQL.
            </p>
          </div>
          <Button asChild className="group">
            <Link href="/admin/candidaturas">
              Gestionar candidaturas
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>

        {/* Estado actual del período */}
        <Link
          href="/admin/periodo"
          className="flex flex-col gap-3 rounded-xl border border-[#CCE2EF] bg-white p-4 shadow-card transition-all duration-200 hover:border-[#00629B]/40 hover:shadow-card-hover sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  Período de recepción de candidaturas
                </p>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${periodMeta.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${periodMeta.dotClass}`} />
                  {periodMeta.label}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                {periodSnapshot.configured
                  ? `Apertura: ${formatGuayaquilDateTime(periodSnapshot.opensAt)} · Cierre: ${formatGuayaquilDateTime(periodSnapshot.closesAt)}`
                  : "Aún no se han configurado fechas oficiales de apertura y cierre."}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#00629B]">
            Configurar período
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        {/* KPIs principales */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.label}
                className="bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-1.5 text-3xl font-bold tabular-nums text-slate-900">
                      <AnimatedNumber value={item.value} />
                    </p>
                  </div>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* KPIs por estado */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {statusKpis.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center justify-between rounded-xl border p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 ${item.tone}`}
              >
                <div>
                  <p className="text-xs font-medium opacity-90">{item.label}</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums">
                    <AnimatedNumber value={item.value} />
                  </p>
                </div>
                <Icon className="h-5 w-5 shrink-0 opacity-80" />
              </Link>
            );
          })}
        </div>

        {/* Gráficos sencillos */}
        <div className="grid gap-6 lg:grid-cols-2">
          <DistributionChart
            title="Distribución por organismo"
            description="Cantidad de candidaturas recibidas en cada organismo."
            items={stats.byOrganization}
            barColorClass="bg-[#00629B]"
          />
          <DistributionChart
            title="Distribución por cargo"
            description="Cantidad de postulaciones registradas por cargo directivo."
            items={stats.byPosition}
            barColorClass="bg-[#003554]"
          />
        </div>

        {/* Últimas candidaturas */}
        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base">
                Postulaciones recientes
              </CardTitle>
              <CardDescription>
                Últimas candidaturas ingresadas a la plataforma.
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/candidaturas">Ver todas</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {stats.recentCandidacies.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Todavía no se han registrado candidaturas.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="py-2.5 pr-4">Código</th>
                      <th className="py-2.5 pr-4">Candidato</th>
                      <th className="py-2.5 pr-4">Organismo</th>
                      <th className="py-2.5 pr-4">Cargo</th>
                      <th className="py-2.5 pr-4">Fecha</th>
                      <th className="py-2.5">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.recentCandidacies.map((row) => (
                      <tr
                        key={row.id}
                        className="transition-colors hover:bg-[#F2F7FB]/60"
                      >
                        <td className="py-3 pr-4">
                          <Link
                            href={`/admin/candidaturas/${row.id}`}
                            className="font-mono text-xs font-semibold text-[#00629B] hover:underline"
                          >
                            {row.unique_code}
                          </Link>
                        </td>
                        <td className="py-3 pr-4 font-medium text-slate-900">
                          <div className="flex items-center gap-2.5">
                            <CandidatePhoto
                              candidateId={row.candidate_id}
                              hasPhoto={Boolean(row.photo_path)}
                              alt={row.candidate_name}
                              size="sm"
                            />
                            <span>{row.candidate_name}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-slate-600">
                          {row.organization}
                        </td>
                        <td className="py-3 pr-4 text-slate-600">
                          {row.position}
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-500">
                          {formatDateTime(row.submitted_at)}
                        </td>
                        <td className="py-3">
                          <StatusBadge status={row.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
