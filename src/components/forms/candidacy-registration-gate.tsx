"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PeriodCountdown } from "@/components/period/period-countdown";
import { CandidacyWizard } from "@/components/forms/candidacy-wizard";
import {
  getPeriodBlockMessage,
  type PeriodStatus,
  type PublicPeriodSnapshot,
} from "@/lib/period/utils";

export function CandidacyRegistrationGate({
  initialSnapshot,
  isConfigured,
  maxSizeMb,
}: {
  initialSnapshot: PublicPeriodSnapshot;
  isConfigured: boolean;
  maxSizeMb: number;
}) {
  const [snapshot, setSnapshot] = useState<PublicPeriodSnapshot>(initialSnapshot);
  const [status, setStatus] = useState<PeriodStatus>(initialSnapshot.status);

  const handleStatusChange = (
    nextStatus: PeriodStatus,
    nextSnapshot: PublicPeriodSnapshot
  ) => {
    setStatus(nextStatus);
    setSnapshot(nextSnapshot);
  };

  const isOpen = status === "active";

  return (
    <div className="space-y-6">
      <PeriodCountdown
        initialSnapshot={initialSnapshot}
        onStatusChange={handleStatusChange}
      />

      {isOpen ? (
        <CandidacyWizard isConfigured={isConfigured} maxSizeMb={maxSizeMb} />
      ) : (
        <Card className="bg-white">
          <CardContent className="flex flex-col items-center gap-4 px-6 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Lock className="h-7 w-7" />
            </div>
            <div className="max-w-lg space-y-2">
              <h2 className="text-xl font-semibold text-slate-900">
                Formulario no disponible en este momento
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                {getPeriodBlockMessage(status, snapshot)}
              </p>
            </div>
            <Button asChild variant="outline" className="mt-2">
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Volver al inicio
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
