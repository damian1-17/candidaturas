"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Loader2,
  PauseCircle,
  PlayCircle,
  Save,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert } from "@/components/ui/alert";
import {
  saveCandidacyPeriodAction,
  toggleCandidacyPeriodAction,
} from "@/app/admin/actions";
import {
  guayaquilLocalToUtcIso,
  PERIOD_TIMEZONE,
  utcIsoToGuayaquilParts,
  type PublicPeriodSnapshot,
} from "@/lib/period/utils";

export function PeriodConfigForm({
  snapshot,
  canEdit,
}: {
  snapshot: PublicPeriodSnapshot;
  canEdit: boolean;
}) {
  const router = useRouter();

  const initialOpen = snapshot.opensAt
    ? utcIsoToGuayaquilParts(snapshot.opensAt)
    : { date: "", time: "08:00" };
  const initialClose = snapshot.closesAt
    ? utcIsoToGuayaquilParts(snapshot.closesAt)
    : { date: "", time: "23:59" };

  const [openDate, setOpenDate] = useState(initialOpen.date);
  const [openTime, setOpenTime] = useState(initialOpen.time);
  const [closeDate, setCloseDate] = useState(initialClose.date);
  const [closeTime, setCloseTime] = useState(initialClose.time);
  const [isEnabled, setIsEnabled] = useState(
    snapshot.configured ? snapshot.isEnabled : true
  );
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || saving || toggling) return;
    setError(null);

    const opensIso = guayaquilLocalToUtcIso(openDate, openTime);
    const closesIso = guayaquilLocalToUtcIso(closeDate, closeTime);

    if (!opensIso || !closesIso) {
      setError("Completa fechas y horas válidas de apertura y cierre.");
      return;
    }

    if (Date.parse(closesIso) <= Date.parse(opensIso)) {
      setError(
        "La fecha y hora de cierre deben ser posteriores a la fecha y hora de apertura."
      );
      return;
    }

    setSaving(true);
    try {
      const result = await saveCandidacyPeriodAction({
        openDate,
        openTime,
        closeDate,
        closeTime,
        isEnabled,
        note: note.trim(),
      });

      if (!result.ok) {
        setError(result.error ?? "No se pudo guardar la configuración.");
        toast.error("Error al guardar", { description: result.error });
        return;
      }

      toast.success("Período de candidaturas actualizado", {
        description:
          "Los cambios se reflejan inmediatamente en el portal público y en el servidor.",
      });
      setNote("");
      router.refresh();
    } catch {
      const msg = "Ocurrió un error inesperado al guardar la configuración.";
      setError(msg);
      toast.error("Error al guardar", { description: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (nextEnabled: boolean) => {
    if (!canEdit || !snapshot.configured || toggling || saving) return;
    setError(null);
    setToggling(true);

    try {
      const result = await toggleCandidacyPeriodAction({
        isEnabled: nextEnabled,
        note: note.trim(),
      });

      if (!result.ok) {
        setError(result.error ?? "No se pudo cambiar el estado del período.");
        toast.error("Error al actualizar estado", { description: result.error });
        return;
      }

      setIsEnabled(nextEnabled);
      setNote("");
      toast.success(
        nextEnabled
          ? "Recepción de candidaturas activada"
          : "Recepción de candidaturas suspendida temporalmente"
      );
      router.refresh();
    } catch {
      const msg = "Ocurrió un error inesperado al cambiar el estado.";
      setError(msg);
      toast.error("Error al actualizar estado", { description: msg });
    } finally {
      setToggling(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {!canEdit && (
        <Alert variant="info" className="flex items-start gap-2.5 text-xs sm:text-sm">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
          <span>
            Vista de solo lectura. Únicamente los administradores con rol{" "}
            <strong>super_admin</strong> pueden modificar las fechas, horarios o
            suspender la recepción de candidaturas.
          </span>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive" className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
          <span>{error}</span>
        </Alert>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="openDate">Fecha de apertura *</Label>
          <Input
            id="openDate"
            type="date"
            required
            value={openDate}
            onChange={(e) => setOpenDate(e.target.value)}
            disabled={!canEdit || saving || toggling}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="openTime">Hora de apertura *</Label>
          <Input
            id="openTime"
            type="time"
            required
            value={openTime}
            onChange={(e) => setOpenTime(e.target.value)}
            disabled={!canEdit || saving || toggling}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="closeDate">Fecha de cierre *</Label>
          <Input
            id="closeDate"
            type="date"
            required
            value={closeDate}
            onChange={(e) => setCloseDate(e.target.value)}
            disabled={!canEdit || saving || toggling}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="closeTime">Hora de cierre *</Label>
          <Input
            id="closeTime"
            type="time"
            required
            value={closeTime}
            onChange={(e) => setCloseTime(e.target.value)}
            disabled={!canEdit || saving || toggling}
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="timezone">Zona horaria oficial</Label>
          <Input
            id="timezone"
            value={`${PERIOD_TIMEZONE} (UTC-05:00)`}
            readOnly
            disabled
            className="bg-slate-50 text-slate-700"
          />
          <p className="text-xs text-slate-500">
            Las fechas se almacenan en UTC en PostgreSQL y se muestran en hora
            oficial de Ecuador ({PERIOD_TIMEZONE}).
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <Checkbox
          id="isEnabled"
          checked={isEnabled}
          disabled={!canEdit || saving || toggling}
          onCheckedChange={(val) => setIsEnabled(Boolean(val))}
          className="mt-0.5"
        />
        <div className="space-y-0.5">
          <Label
            htmlFor="isEnabled"
            className="cursor-pointer text-sm font-semibold text-slate-900"
          >
            Recepción de candidaturas habilitada
          </Label>
          <p className="text-xs text-slate-600">
            Si desmarcas esta opción, el período quedará en estado{" "}
            <strong>Suspendido</strong> y el formulario permanecerá bloqueado
            aunque esté dentro del rango de fechas.
          </p>
        </div>
      </div>

      {canEdit && (
        <div className="space-y-2">
          <Label htmlFor="periodNote">Nota o justificación (opcional)</Label>
          <Textarea
            id="periodNote"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej. Ampliación aprobada por la Comisión Electoral..."
            disabled={saving || toggling}
          />
        </div>
      )}

      {canEdit && (
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <Button type="submit" disabled={saving || toggling}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Guardar configuración
              </>
            )}
          </Button>

          {snapshot.configured && (
            <Button
              type="button"
              variant={snapshot.isEnabled ? "outline" : "default"}
              disabled={saving || toggling}
              onClick={() => handleQuickToggle(!snapshot.isEnabled)}
              className={
                snapshot.isEnabled
                  ? "border-amber-300 text-amber-800 hover:bg-amber-50 hover:text-amber-900"
                  : "bg-emerald-700 hover:bg-emerald-800 text-white"
              }
            >
              {toggling ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Actualizando...
                </>
              ) : snapshot.isEnabled ? (
                <>
                  <PauseCircle className="h-4 w-4" />
                  Suspender recepción
                </>
              ) : (
                <>
                  <PlayCircle className="h-4 w-4" />
                  Activar recepción
                </>
              )}
            </Button>
          )}
        </div>
      )}
    </form>
  );
}
