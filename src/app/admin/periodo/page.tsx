import Link from "next/link";
import { ExternalLink, History } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { PeriodConfigForm } from "@/components/admin/period-config-form";
import { PeriodCountdown } from "@/components/period/period-countdown";
import { ShareCountdownButtons } from "@/components/period/share-countdown-buttons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/admin";
import { getAdminPeriodDetails } from "@/lib/period/server";
import {
  formatGuayaquilDateTime,
  PERIOD_STATUS_CONFIG,
} from "@/lib/period/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Período de candidaturas",
};

const ACTION_LABELS: Record<
  "created" | "updated" | "enabled" | "suspended",
  { label: string; variant: "default" | "success" | "warning" | "secondary" }
> = {
  created: { label: "Configuración inicial", variant: "default" },
  updated: { label: "Actualización de fechas", variant: "secondary" },
  enabled: { label: "Recepción activada", variant: "success" },
  suspended: { label: "Recepción suspendida", variant: "warning" },
};

export default async function AdminPeriodoPage() {
  const admin = await requireAdmin();
  const { snapshot, auditLogs } = await getAdminPeriodDetails();
  const canEdit = admin.role === "super_admin";
  const statusConfig = PERIOD_STATUS_CONFIG[snapshot.status];

  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Período de candidaturas
            </h1>
            <p className="text-sm text-slate-600">
              Configura la apertura, cierre y disponibilidad oficial del
              formulario de inscripción en zona horaria{" "}
              <strong>America/Guayaquil</strong>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ShareCountdownButtons size="sm" variant="compact" />
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href="/cuenta-regresiva" target="_blank">
                <ExternalLink className="h-3.5 w-3.5" />
                Ver reloj público
              </Link>
            </Button>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${statusConfig.badgeClass}`}
            >
              <span className={`h-2 w-2 rounded-full ${statusConfig.dotClass}`} />
              {statusConfig.label}
            </span>
          </div>
        </div>

        {/* Vista previa en vivo del reloj */}
        <PeriodCountdown initialSnapshot={snapshot} />

        {/* Resumen actual + Formulario de configuración */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="bg-white lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">
                Configuración de fechas y horarios
              </CardTitle>
              <CardDescription>
                Los cambios se aplican inmediatamente en el portal público y en
                la validación del servidor sin requerir un nuevo despliegue.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PeriodConfigForm snapshot={snapshot} canEdit={canEdit} />
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-base">Resumen oficial actual</CardTitle>
              <CardDescription>
                Valores persistidos actualmente en Supabase.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Apertura</p>
                <p className="font-semibold text-slate-900">
                  {snapshot.configured
                    ? formatGuayaquilDateTime(snapshot.opensAt)
                    : "No definida"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Cierre</p>
                <p className="font-semibold text-slate-900">
                  {snapshot.configured
                    ? formatGuayaquilDateTime(snapshot.closesAt)
                    : "No definida"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Zona horaria</p>
                <p className="font-medium text-slate-900">{snapshot.timezone}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Habilitación manual</p>
                <p className="font-medium text-slate-900">
                  {!snapshot.configured
                    ? "Pendiente"
                    : snapshot.isEnabled
                      ? "Activa"
                      : "Suspendida"}
                </p>
              </div>
              {snapshot.updatedAt && (
                <div>
                  <p className="text-xs text-slate-500">Última actualización</p>
                  <p className="text-xs text-slate-700">
                    {formatGuayaquilDateTime(snapshot.updatedAt)}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Historial de auditoría */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4 text-[#00629B]" />
              Historial de modificaciones
            </CardTitle>
            <CardDescription>
              Auditoría permanente de cambios de fechas, horarios y estado del
              período electoral.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {auditLogs.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Aún no se han registrado modificaciones del período.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 font-semibold uppercase tracking-wide text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Acción</th>
                      <th className="px-3 py-2.5">Valores anteriores</th>
                      <th className="px-3 py-2.5">Nuevos valores</th>
                      <th className="px-3 py-2.5">Responsable</th>
                      <th className="px-3 py-2.5">Nota</th>
                      <th className="px-3 py-2.5">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => {
                      const actionMeta = ACTION_LABELS[log.action];
                      return (
                        <tr key={log.id} className="align-top hover:bg-slate-50/70">
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <Badge variant={actionMeta.variant}>
                              {actionMeta.label}
                            </Badge>
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {log.previous_opens_at ? (
                              <div className="space-y-0.5">
                                <p>
                                  Abre: {formatGuayaquilDateTime(log.previous_opens_at)}
                                </p>
                                <p>
                                  Cierra: {formatGuayaquilDateTime(log.previous_closes_at)}
                                </p>
                                <p>
                                  Estado:{" "}
                                  {log.previous_is_enabled
                                    ? "Habilitado"
                                    : "Suspendido"}
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-slate-800">
                            <div className="space-y-0.5">
                              <p>Abre: {formatGuayaquilDateTime(log.new_opens_at)}</p>
                              <p>Cierra: {formatGuayaquilDateTime(log.new_closes_at)}</p>
                              <p>
                                Estado:{" "}
                                {log.new_is_enabled ? "Habilitado" : "Suspendido"}
                              </p>
                            </div>
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <p className="font-medium text-slate-900">
                              {log.administrator_name}
                            </p>
                            <p className="text-slate-500">
                              {log.administrator_email}
                            </p>
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 max-w-xs">
                            {log.note || <span className="text-slate-400">—</span>}
                          </td>
                          <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">
                            {formatGuayaquilDateTime(log.created_at)}
                          </td>
                        </tr>
                      );
                    })}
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
