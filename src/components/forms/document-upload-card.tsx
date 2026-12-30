"use client";

import { useRef } from "react";
import {
  CheckCircle2,
  FileText,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { DocumentDefinition } from "@/config/candidacy";
import { formatFileSize } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

export function DocumentUploadCard({
  definition,
  file,
  maxSizeMb,
  error,
  onSelect,
  onRemove,
  disabled = false,
}: {
  definition: DocumentDefinition;
  file?: File;
  maxSizeMb: number;
  error?: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      onSelect(selected);
    }
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div
      className={cn(
        "rounded-xl border p-5 transition-all duration-200",
        file
          ? "border-emerald-200 bg-emerald-50/40 shadow-2xs"
          : error
            ? "border-rose-300 bg-rose-50/30"
            : "border-slate-200 bg-white hover:border-[#00629B]/35"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        disabled={disabled}
        onChange={handleFileChange}
        aria-label={`Cargar ${definition.title}`}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#00629B]">
              {definition.numberLabel}
            </span>
            {definition.conditionalBadge && (
              <Badge variant="warning">{definition.conditionalBadge}</Badge>
            )}
            {file ? (
              <Badge variant="success" className="gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Cargado
              </Badge>
            ) : (
              <Badge variant="secondary">Pendiente</Badge>
            )}
          </div>
          <h4 className="text-base font-semibold text-slate-900">
            {definition.title}
          </h4>
          <p className="text-sm text-slate-600">{definition.description}</p>
        </div>
      </div>

      {file ? (
        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-emerald-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#E6F1F7] text-[#00629B]">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {file.name}
              </p>
              <p className="text-xs text-slate-500">
                PDF · {formatFileSize(file.size)}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reemplazar
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={onRemove}
              className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="group flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/80 px-4 py-6 text-center transition-all duration-200 hover:border-[#00629B] hover:bg-[#F2F7FB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00629B] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#00629B] shadow-2xs transition-transform duration-200 group-hover:-translate-y-0.5">
              <Upload className="h-5 w-5" />
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-slate-800">
                Seleccionar archivo PDF
              </p>
              <p className="text-xs text-slate-500">
                Solo archivos .pdf · Máximo {maxSizeMb} MB
              </p>
            </div>
          </button>
        </div>
      )}

      {error && <p className="mt-2 text-xs font-medium text-rose-700">{error}</p>}
    </div>
  );
}
