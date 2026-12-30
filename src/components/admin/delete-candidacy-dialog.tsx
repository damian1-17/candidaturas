"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deleteCandidacyAction } from "@/app/admin/actions";

export function DeleteCandidacyDialog({
  candidacyId,
  candidateName,
  position,
  organization,
  email,
  redirectAfterDelete,
  size = "sm",
  showLabel = true,
}: {
  candidacyId: string;
  candidateName: string;
  position: string;
  organization: string;
  email: string;
  redirectAfterDelete?: string;
  size?: "sm" | "default";
  showLabel?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    if (deleting) return;
    setOpen(nextOpen);
    if (!nextOpen) {
      setReason("");
      setError(null);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleting) return;

    const cleanReason = reason.trim();
    if (cleanReason.length < 5) {
      setError(
        "Debes indicar un motivo de eliminación (mínimo 5 caracteres)."
      );
      return;
    }

    setError(null);
    setDeleting(true);

    try {
      const result = await deleteCandidacyAction({
        candidacyId,
        reason: cleanReason,
      });

      if (!result.ok) {
        const msg = result.error ?? "No se pudo eliminar la candidatura.";
        setError(msg);
        toast.error("Error al eliminar", { description: msg });
        return;
      }

      if (result.warning) {
        toast.warning("Candidatura eliminada con observaciones", {
          description: result.warning,
        });
      } else {
        toast.success("Candidatura eliminada correctamente", {
          description: `Se eliminó la postulación de ${candidateName} y quedó registrada en auditoría.`,
        });
      }

      setOpen(false);
      setReason("");

      if (redirectAfterDelete) {
        router.push(redirectAfterDelete);
      }
      router.refresh();
    } catch {
      const msg = "Ocurrió un error inesperado al eliminar la candidatura.";
      setError(msg);
      toast.error("Error al eliminar", { description: msg });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size={size}
          className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
          aria-label={`Eliminar candidatura de ${candidateName}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
          {showLabel && <span>Eliminar candidatura</span>}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-rose-800">
            <AlertTriangle className="h-5 w-5 shrink-0 text-rose-700" />
            Eliminar candidatura
          </DialogTitle>
          <DialogDescription>
            Esta operación es irreversible y quedará registrada en el historial
            de auditoría de la Comisión Electoral.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleConfirm} className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
            <dl className="space-y-2">
              <div>
                <dt className="text-xs text-slate-500">
                  Nombre completo del postulante
                </dt>
                <dd className="font-semibold text-slate-900">{candidateName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">
                  Cargo al que se postula
                </dt>
                <dd className="font-medium text-slate-900">
                  {position} · {organization}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">
                  Correo electrónico registrado
                </dt>
                <dd className="font-medium text-slate-900">{email}</dd>
              </div>
            </dl>
          </div>

          <Alert variant="destructive" className="text-xs leading-relaxed">
            <strong>Advertencia:</strong> Al confirmar se eliminarán el registro
            de la candidatura, sus declaraciones, historial de revisión,
            documentos PDF adjuntos y (si no tiene otras postulaciones) los
            datos personales y la fotografía del postulante. El registro de
            auditoría de esta eliminación se conservará de forma permanente.
          </Alert>

          <div className="space-y-1.5">
            <Label htmlFor={`delete-reason-${candidacyId}`}>
              Motivo de la eliminación *
            </Label>
            <Textarea
              id={`delete-reason-${candidacyId}`}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Ej. Candidatura duplicada o registrada por error..."
              disabled={deleting}
              required
              minLength={5}
            />
            {error && (
              <p className="text-xs font-medium text-rose-700">{error}</p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => handleOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={deleting || reason.trim().length < 5}
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Eliminando...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Confirmar eliminación
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
