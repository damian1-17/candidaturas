import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CandidacyRegistrationGate } from "@/components/forms/candidacy-registration-gate";
import { getPublicPeriodSnapshot } from "@/lib/period/server";
import {
  getPublicMaxDocumentSizeMb,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Registrar candidatura",
};

export default async function CandidaturaPage() {
  const isConfigured = isSupabaseAdminConfigured();
  const maxSizeMb = getPublicMaxDocumentSizeMb();
  const initialSnapshot = await getPublicPeriodSnapshot();

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <SiteHeader showCta={false} compact />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <div className="mb-8 space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Registro de candidatura
          </h1>
          <p className="text-sm text-slate-600 sm:text-base">
            Completa los cinco pasos del formulario y adjunta la documentación
            solicitada en formato PDF. Puedes avanzar y regresar sin perder la
            información ingresada.
          </p>
        </div>

        <CandidacyRegistrationGate
          initialSnapshot={initialSnapshot}
          isConfigured={isConfigured}
          maxSizeMb={maxSizeMb}
        />
      </main>

      <SiteFooter />
    </div>
  );
}
