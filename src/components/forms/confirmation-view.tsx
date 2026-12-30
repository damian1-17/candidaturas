"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Copy, Home, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { CONFIRMATION_STORAGE_KEY } from "./candidacy-wizard";
import { formatLongDateTime } from "@/lib/utils/format";
import type { CandidacyConfirmation } from "@/types/candidacy";

export function ConfirmationView() {
  const [confirmation, setConfirmation] =
    useState<CandidacyConfirmation | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(CONFIRMATION_STORAGE_KEY);
      if (raw) {
        setConfirmation(JSON.parse(raw) as CandidacyConfirmation);
      }
    } catch {
      setConfirmation(null);
    } finally {
      setLoaded(true);
    }
  }, []);

  const handleCopyCode = async () => {
    if (!confirmation) return;
    try {
      await navigator.clipboard.writeText(confirmation.uniqueCode);
      toast.success("Código copiado al portapapeles");
    } catch {
      toast.error("No se pudo copiar el código");
    }
  };

  if (!loaded) {
    return (
      <Card className="bg-white">
        <CardContent className="p-8 text-center text-sm text-slate-500">
          Cargando comprobante...
        </CardContent>
      </Card>
    );
  }

  if (!confirmation) {
    return (
      <Card className="bg-white">
        <CardContent className="space-y-4 p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            No se encontró un comprobante reciente
          </h1>
          <p className="text-sm text-slate-600">
            Si ya enviaste tu candidatura, guarda el código único entregado al
            finalizar el registro. Para iniciar una nueva postulación, regresa
            al formulario.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild>
              <Link href="/">Volver al inicio</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/candidatura">Ir al formulario</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white">
      <CardContent className="space-y-6 p-6 sm:p-10">
        <div className="flex flex-col items-center space-y-3 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Tu candidatura ha sido registrada correctamente
          </h1>
          <p className="max-w-xl text-sm text-slate-600 sm:text-base">
            Conserva el siguiente código único como comprobante de recepción de
            tu postulación.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#CCE2EF] bg-[#E6F1F7] p-5 text-center sm:flex-row">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#004B77]">
              Código único de candidatura
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-wide text-[#003554]">
              {confirmation.uniqueCode}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyCode}
            className="print:hidden"
          >
            <Copy className="h-4 w-4" />
            Copiar código
          </Button>
        </div>

        <dl className="grid gap-4 rounded-xl border border-slate-200 p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Nombre del candidato</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {confirmation.candidateName}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Fecha y hora de registro</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {formatLongDateTime(confirmation.submittedAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Organismo</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {confirmation.organization}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Cargo</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {confirmation.position}
            </dd>
          </div>
        </dl>

        <Alert variant="info">
          Tu documentación será revisada por la comisión responsable del proceso
          electoral. El registro de tu candidatura no implica su aprobación.
        </Alert>

        <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row print:hidden">
          <Button asChild>
            <Link href="/">
              <Home className="h-4 w-4" />
              Volver al inicio
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Imprimir comprobante
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
