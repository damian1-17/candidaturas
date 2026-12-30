import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { getFilteredCandidacies } from "@/lib/admin/queries";
import {
  getOrganizationTypeLabel,
  STATUS_CONFIG,
} from "@/config/candidacy";
import { formatDateTime } from "@/lib/utils/format";

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "No autorizado para exportar información." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") === "csv" ? "csv" : "xlsx";
  const sort = searchParams.get("sort") === "asc" ? "asc" : "desc";

  // Obtener todas las coincidencias filtradas (sin límite de página normal)
  const { items } = await getFilteredCandidacies({
    q: searchParams.get("q") ?? undefined,
    organizationType: searchParams.get("organizationType") ?? undefined,
    organization: searchParams.get("organization") ?? undefined,
    position: searchParams.get("position") ?? undefined,
    semester: searchParams.get("semester") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    sort,
    page: 1,
    pageSize: 10000,
  });

  // Solo columnas permitidas (sin enlaces públicos a documentos ni datos internos sensibles)
  const rows = items.map((item) => ({
    "Código de candidatura": item.unique_code,
    "Nombres y apellidos": `${item.candidate.first_name} ${item.candidate.last_name}`,
    Cédula: item.candidate.identification_number,
    Correo: item.candidate.institutional_email,
    Teléfono: item.candidate.phone,
    Carrera: item.candidate.career,
    Semestre: item.candidate.semester,
    "Tipo de organismo": getOrganizationTypeLabel(item.organization_type),
    Organismo: item.organization,
    Cargo: item.position,
    "Fecha de registro": formatDateTime(item.submitted_at),
    "Estado de revisión": STATUS_CONFIG[item.status].label,
  }));

  const dateStamp = new Date().toISOString().slice(0, 10);

  if (format === "csv") {
    const headers = [
      "Código de candidatura",
      "Nombres y apellidos",
      "Cédula",
      "Correo",
      "Teléfono",
      "Carrera",
      "Semestre",
      "Tipo de organismo",
      "Organismo",
      "Cargo",
      "Fecha de registro",
      "Estado de revisión",
    ] as const;

    const lines = [
      headers.map((h) => escapeCsvCell(h)).join(","),
      ...rows.map((r) => headers.map((h) => escapeCsvCell(r[h])).join(",")),
    ];

    const csvContent = `\uFEFF${lines.join("\r\n")}`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="candidaturas-ieee-utn-2027-${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet["!cols"] = [
    { wch: 22 },
    { wch: 28 },
    { wch: 14 },
    { wch: 28 },
    { wch: 15 },
    { wch: 30 },
    { wch: 10 },
    { wch: 20 },
    { wch: 26 },
    { wch: 24 },
    { wch: 18 },
    { wch: 18 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Candidaturas");

  const buffer = XLSX.write(workbook, {
    type: "buffer",
    bookType: "xlsx",
  }) as Buffer;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="candidaturas-ieee-utn-2027-${dateStamp}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
