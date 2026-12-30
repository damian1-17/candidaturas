import { Suspense } from "react";
import { History } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { CandidaciesTable } from "@/components/admin/candidacies-table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/admin";
import {
  getDeletionAuditLogs,
  getFilteredCandidacies,
} from "@/lib/admin/queries";
import { formatLongDateTime } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Gestión de candidaturas",
};

export default async function AdminCandidaturasPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    organizationType?: string;
    organization?: string;
    position?: string;
    semester?: string;
    status?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const sort = params.sort === "asc" ? "asc" : "desc";
  const page = Number(params.page) || 1;

  const [result, auditLogs] = await Promise.all([
    getFilteredCandidacies({
      q: params.q,
      organizationType: params.organizationType,
      organization: params.organization,
      position: params.position,
      semester: params.semester,
      status: params.status,
      sort,
      page,
      pageSize: 15,
    }),
    getDeletionAuditLogs(15),
  ]);

  const canDelete = admin.role === "super_admin";

  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gestión de candidaturas
          </h1>
          <p className="text-sm text-slate-600">
            Busca, filtra, revisa y exporta las postulaciones registradas en el
            proceso electoral 2027.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Cargando candidaturas...
            </div>
          }
        >
          <CandidaciesTable
            items={result.items}
            total={result.total}
            page={result.page}
            totalPages={result.totalPages}
            canDelete={canDelete}
            filters={{
              q: params.q ?? "",
              organizationType: params.organizationType ?? "",
              organization: params.organization ?? "",
              position: params.position ?? "",
              semester: params.semester ?? "",
              status: params.status ?? "",
              sort,
            }}
          />
        </Suspense>

        {auditLogs.length > 0 && (
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="h-4 w-4 text-[#00629B]" />
                Auditoría de eliminaciones
              </CardTitle>
              <CardDescription>
                Registro permanente de candidaturas eliminadas por
                administradores autorizados (super_admin).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 font-semibold uppercase tracking-wide text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Código</th>
                      <th className="px-3 py-2.5">Postulante</th>
                      <th className="px-3 py-2.5">Cargo</th>
                      <th className="px-3 py-2.5">Motivo</th>
                      <th className="px-3 py-2.5">Responsable</th>
                      <th className="px-3 py-2.5">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="align-top hover:bg-slate-50/70">
                        <td className="px-3 py-2.5 font-mono font-semibold text-slate-700 whitespace-nowrap">
                          {log.unique_code}
                        </td>
                        <td className="px-3 py-2.5">
                          <p className="font-medium text-slate-900">
                            {log.candidate_name}
                          </p>
                          <p className="text-slate-500">{log.candidate_email}</p>
                        </td>
                        <td className="px-3 py-2.5 text-slate-700">
                          {log.position} · {log.organization}
                        </td>
                        <td className="px-3 py-2.5 text-slate-700 max-w-xs">
                          {log.reason}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                          {log.administrator_name}
                        </td>
                        <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">
                          {formatLongDateTime(log.deleted_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminShell>
  );
}
