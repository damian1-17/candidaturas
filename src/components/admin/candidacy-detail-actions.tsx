"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ALL_STATUSES,
  DOCUMENT_DEFINITIONS,
  STATUS_CONFIG,
  type CandidacyStatus,
} from "@/config/candidacy";
import {
  toggleDocumentVerifiedAction,
  updateCandidacyStatusAction,
} from "@/app/admin/actions";
import { formatFileSize } from "@/lib/utils/format";
import type { DocumentRecord } from "@/types/candidacy";

export function DocumentsReviewPanel({
  candidacyId,
  documents,
}: {
  candidacyId: string;
  documents: DocumentRecord[];
}) {
  const router = useRouter();
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);
  const [togglingDocId, setTogglingDocId] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    url: string;
    title: string;
    fileName: string;
  } | null>(null);

  const requestSignedUrl = async (docId: string, download: boolean) => {
    setLoadingDocId(docId);
    try {
      const res = await fetch(
        `/api/admin/documents/${docId}${download ? "?download=1" : ""}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        url?: string;
        fileName?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "No se pudo generar el enlace seguro.");
      }
      return { url: data.url, fileName: data.fileName ?? "documento.pdf" };
    } catch (error) {
      toast.error("Error de acceso al documento", {
        description:
          error instanceof Error ? error.message : "Intenta nuevamente.",
      });
      return null;
    } finally {
      setLoadingDocId(null);
    }
  };

  const handleView = async (doc: DocumentRecord) => {
    const result = await requestSignedUrl(doc.id, false);
    if (!result) return;
    setPreview({
      url: result.url,
      title: DOCUMENT_DEFINITIONS[doc.document_type]?.title ?? doc.file_name,
      fileName: result.fileName,
    });
  };

  const handleDownload = async (doc: DocumentRecord) => {
    const result = await requestSignedUrl(doc.id, true);
    if (!result) return;
    window.open(result.url, "_blank", "noopener,noreferrer");
  };

  const handleToggleVerified = async (doc: DocumentRecord, checked: boolean) => {
    setTogglingDocId(doc.id);
    const res = await toggleDocumentVerifiedAction({
      documentId: doc.id,
      candidacyId,
      verified: checked,
    });
    setTogglingDocId(null);

    if (!res.ok) {
      toast.error("No se pudo actualizar", { description: res.error });
      return;
    }

    toast.success(
      checked ? "Documento marcado como comprobado" : "Verificación retirada"
    );
    router.refresh();
  };

  return (
    <>
      <div className="space-y-3">
        {documents.length === 0 ? (
          <p className="text-sm text-slate-500">
            No existen documentos registrados para esta candidatura.
          </p>
        ) : (
          documents.map((doc) => {
            const def = DOCUMENT_DEFINITIONS[doc.document_type];
            const busy = loadingDocId === doc.id;

            return (
              <div
                key={doc.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">
                        {def?.title ?? doc.document_type}
                      </p>
                      {doc.verified ? (
                        <Badge variant="success" className="gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Comprobado
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Por comprobar</Badge>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-600">
                      {doc.file_name} · {formatFileSize(doc.file_size)}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <Checkbox
                        id={`verify-${doc.id}`}
                        checked={doc.verified}
                        disabled={togglingDocId === doc.id}
                        onCheckedChange={(val) =>
                          handleToggleVerified(doc, Boolean(val))
                        }
                      />
                      <Label
                        htmlFor={`verify-${doc.id}`}
                        className="cursor-pointer text-xs font-normal text-slate-700"
                      >
                        Marcar documento como comprobado
                      </Label>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => handleView(doc)}
                  >
                    {busy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    Visualizar
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={busy}
                    onClick={() => handleDownload(doc)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Descargar
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Dialog
        open={Boolean(preview)}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{preview?.title}</DialogTitle>
            <DialogDescription className="flex flex-wrap items-center justify-between gap-2">
              <span>{preview?.fileName} (enlace temporal de 2 minutos)</span>
              {preview?.url && (
                <a
                  href={preview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#00629B] hover:underline"
                >
                  Abrir en pestaña nueva
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </DialogDescription>
          </DialogHeader>
          {preview?.url && (
            <iframe
              src={preview.url}
              title={preview.title}
              className="h-[70vh] w-full rounded-lg border border-slate-200 bg-slate-100"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function StatusUpdateForm({
  candidacyId,
  currentStatus,
}: {
  candidacyId: string;
  currentStatus: CandidacyStatus;
}) {
  const router = useRouter();
  const [newStatus, setNewStatus] = useState<CandidacyStatus>(currentStatus);
  const [observation, setObservation] = useState("");
  const [saving, setSaving] = useState(false);

  const requiresObs = STATUS_CONFIG[newStatus].requiresObservation;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (requiresObs && observation.trim().length < 5) {
      toast.error("Observación requerida", {
        description:
          newStatus === "observada"
            ? "Describe la observación antes de guardar."
            : "Indica el motivo del rechazo antes de guardar.",
      });
      return;
    }

    setSaving(true);
    const res = await updateCandidacyStatusAction({
      candidacyId,
      newStatus,
      observation: observation.trim(),
    });
    setSaving(false);

    if (!res.ok) {
      toast.error("No se pudo actualizar el estado", {
        description: res.error,
      });
      return;
    }

    toast.success("Estado actualizado correctamente");
    setObservation("");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="newStatus">Nuevo estado</Label>
        <Select
          value={newStatus}
          onValueChange={(value) => setNewStatus(value as CandidacyStatus)}
        >
          <SelectTrigger id="newStatus">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ALL_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {STATUS_CONFIG[status].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-slate-500">
          {STATUS_CONFIG[newStatus].description}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="observation">
          {newStatus === "observada"
            ? "Descripción de la observación *"
            : newStatus === "rechazada"
              ? "Motivo del rechazo *"
              : "Observación (opcional)"}
        </Label>
        <Textarea
          id="observation"
          value={observation}
          onChange={(e) => setObservation(e.target.value)}
          placeholder={
            newStatus === "observada"
              ? "Detalla las observaciones encontradas en la documentación o requisitos..."
              : newStatus === "rechazada"
                ? "Especifica claramente el motivo por el cual se rechaza la candidatura..."
                : "Puedes agregar una nota para el historial administrativo..."
          }
          required={requiresObs}
        />
      </div>

      <Button type="submit" className="w-full" disabled={saving}>
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Guardando cambio...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Actualizar estado
          </>
        )}
      </Button>
    </form>
  );
}
