"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FilterX,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "./status-badge";
import { CandidatePhoto } from "./candidate-photo";
import { DeleteCandidacyDialog } from "./delete-candidacy-dialog";
import {
  AFFINITY_GROUPS,
  ALL_POSITIONS,
  ALL_STATUSES,
  getOrganizationTypeLabel,
  ORGANIZATION_TYPES,
  RAMA_NAME,
  SEMESTERS,
  STATUS_CONFIG,
  TECHNICAL_CHAPTERS,
} from "@/config/candidacy";
import { formatDateTime } from "@/lib/utils/format";
import type { CandidacyWithCandidate } from "@/types/candidacy";

const ALL_VALUE = "__all__";

export function CandidaciesTable({
  items,
  total,
  page,
  totalPages,
  filters,
  canDelete = false,
}: {
  items: CandidacyWithCandidate[];
  total: number;
  page: number;
  totalPages: number;
  filters: {
    q: string;
    organizationType: string;
    organization: string;
    position: string;
    semester: string;
    status: string;
    sort: "asc" | "desc";
  };
  canDelete?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchText, setSearchText] = useState(filters.q);

  const pushParams = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === ALL_VALUE) {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    if (!("page" in updates)) {
      next.delete("page");
    }
    router.push(`/admin/candidaturas?${next.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    pushParams({ q: searchText.trim() || undefined });
  };

  const buildExportUrl = (format: "xlsx" | "csv") => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.organizationType)
      params.set("organizationType", filters.organizationType);
    if (filters.organization) params.set("organization", filters.organization);
    if (filters.position) params.set("position", filters.position);
    if (filters.semester) params.set("semester", filters.semester);
    if (filters.status) params.set("status", filters.status);
    params.set("sort", filters.sort);
    params.set("format", format);
    return `/api/admin/export?${params.toString()}`;
  };

  const hasActiveFilters = Boolean(
    filters.q ||
      filters.organizationType ||
      filters.organization ||
      filters.position ||
      filters.semester ||
      filters.status
  );

  const clearFilters = () => {
    setSearchText("");
    router.push("/admin/candidaturas");
  };

  return (
    <div className="space-y-4">
      {/* Barra de búsqueda y exportación */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-1 gap-2 max-w-xl"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Buscar por nombre, cédula o código..."
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="secondary">
              Buscar
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <a href={buildExportUrl("xlsx")}>
                <Download className="h-4 w-4" />
                Exportar Excel
              </a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href={buildExportUrl("csv")}>
                <Download className="h-4 w-4" />
                Exportar CSV
              </a>
            </Button>
          </div>
        </div>

        {/* Filtros */}
        <div className="grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-6">
          <Select
            value={filters.organizationType || ALL_VALUE}
            onValueChange={(value) =>
              pushParams({
                organizationType: value === ALL_VALUE ? undefined : value,
                organization: undefined,
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Tipo de organismo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Todos los tipos</SelectItem>
              {ORGANIZATION_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={
              TECHNICAL_CHAPTERS.some((c) => c.value === filters.organization)
                ? filters.organization
                : ALL_VALUE
            }
            onValueChange={(value) =>
              pushParams({
                organizationType:
                  value === ALL_VALUE
                    ? filters.organizationType || undefined
                    : "capitulo_tecnico",
                organization: value === ALL_VALUE ? undefined : value,
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Capítulo técnico" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Todos los capítulos</SelectItem>
              {TECHNICAL_CHAPTERS.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={
              AFFINITY_GROUPS.some((g) => g.value === filters.organization)
                ? filters.organization
                : ALL_VALUE
            }
            onValueChange={(value) =>
              pushParams({
                organizationType:
                  value === ALL_VALUE
                    ? filters.organizationType || undefined
                    : "grupo_afinidad",
                organization: value === ALL_VALUE ? undefined : value,
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Grupo de afinidad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Todos los grupos</SelectItem>
              {AFFINITY_GROUPS.map((g) => (
                <SelectItem key={g.value} value={g.value}>
                  {g.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.position || ALL_VALUE}
            onValueChange={(value) =>
              pushParams({
                position: value === ALL_VALUE ? undefined : value,
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Cargo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Todos los cargos</SelectItem>
              {ALL_POSITIONS.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.semester || ALL_VALUE}
            onValueChange={(value) =>
              pushParams({
                semester: value === ALL_VALUE ? undefined : value,
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Semestre" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Todos los semestres</SelectItem>
              {SEMESTERS.map((s) => (
                <SelectItem key={s.value} value={String(s.value)}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.status || ALL_VALUE}
            onValueChange={(value) =>
              pushParams({
                status: value === ALL_VALUE ? undefined : value,
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Todos los estados</SelectItem>
              {ALL_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_CONFIG[s].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {total} {total === 1 ? "candidatura encontrada" : "candidaturas encontradas"}
            {filters.organization === RAMA_NAME && " · Rama Estudiantil IEEE-UTN"}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                pushParams({ sort: filters.sort === "desc" ? "asc" : "desc" })
              }
            >
              <ArrowDownUp className="h-3.5 w-3.5" />
              Fecha: {filters.sort === "desc" ? "Más recientes" : "Más antiguas"}
            </Button>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearFilters}
              >
                <FilterX className="h-3.5 w-3.5" />
                Limpiar filtros
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#F2F7FB] text-xs font-semibold uppercase tracking-wide text-[#003554]">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Candidato</th>
                <th className="px-4 py-3">Cédula</th>
                <th className="px-4 py-3">Correo institucional</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Organismo</th>
                <th className="px-4 py-3">Cargo</th>
                <th className="px-4 py-3">Sem.</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
                    className="px-4 py-12 text-center text-sm text-slate-500"
                  >
                    No se encontraron candidaturas con los criterios actuales.
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[#F2F7FB]/60"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#004B77] whitespace-nowrap">
                      {row.unique_code}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <CandidatePhoto
                          candidateId={row.candidate.id}
                          hasPhoto={Boolean(row.candidate.photo_path)}
                          alt={`${row.candidate.first_name} ${row.candidate.last_name}`}
                          size="sm"
                        />
                        <span>
                          {row.candidate.first_name} {row.candidate.last_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-700 whitespace-nowrap">
                      {row.candidate.identification_number}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {row.candidate.institutional_email}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {getOrganizationTypeLabel(row.organization_type)}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {row.organization}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {row.position}
                    </td>
                    <td className="px-4 py-3 text-center tabular-nums text-slate-700">
                      {row.candidate.semester}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                      {formatDateTime(row.submitted_at)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/admin/candidaturas/${row.id}`}>
                            <Eye className="h-3.5 w-3.5" />
                            Ver detalle
                          </Link>
                        </Button>
                        {canDelete && (
                          <DeleteCandidacyDialog
                            candidacyId={row.id}
                            candidateName={`${row.candidate.first_name} ${row.candidate.last_name}`}
                            position={row.position}
                            organization={row.organization}
                            email={row.candidate.institutional_email}
                            size="sm"
                            showLabel={false}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-600">
          <span>
            Página <strong>{page}</strong> de <strong>{totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => pushParams({ page: String(page - 1) })}
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => pushParams({ page: String(page + 1) })}
            >
              Siguiente
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
