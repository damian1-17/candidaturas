import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Clock, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PeriodCountdown } from "@/components/period/period-countdown";
import { ShareCountdownButtons } from "@/components/period/share-countdown-buttons";
import { FadeIn } from "@/components/ui/motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPublicPeriodSnapshot } from "@/lib/period/server";
import { formatGuayaquilDateTime } from "@/lib/period/utils";
import { PROJECT_INFO } from "@/config/candidacy";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cuenta regresiva oficial",
  description:
    "Consulta públicamente el tiempo restante para la apertura o el cierre del período de Candidaturas IEEE-UTN 2027 (zona horaria America/Guayaquil).",
  openGraph: {
    title: "Cuenta regresiva — Candidaturas IEEE-UTN 2027",
    description:
      "Sigue en vivo el estado oficial y el tiempo restante para el período de recepción de candidaturas IEEE-UTN 2027.",
    type: "website",
    locale: "es_EC",
  },
  twitter: {
    card: "summary",
    title: "Cuenta regresiva — Candidaturas IEEE-UTN 2027",
    description:
      "Consulta en tiempo real el tiempo restante del período de candidaturas IEEE-UTN 2027.",
  },
};

export default async function CuentaRegresivaPage() {
  const snapshot = await getPublicPeriodSnapshot();

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <SiteHeader />

      <main className="relative flex-1">
        <div
          className="bg-ieee-grid pointer-events-none absolute inset-x-0 top-0 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#00629B] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al portal principal
            </Link>
          </div>

          <div className="space-y-8">
            {/* Encabezado institucional */}
            <FadeIn delay={0.02} className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-xl border border-slate-200/90 bg-white px-3 py-2 shadow-card">
                  <Image
                    src="/logos/ieee-utn-logo-placeholder.svg"
                    alt="Logotipo IEEE-UTN"
                    width={156}
                    height={44}
                    className="h-8 w-auto"
                  />
                </div>
                <Badge className="gap-1.5 border border-[#CCE2EF] bg-[#E6F1F7] px-3 py-1 text-[#004B77]">
                  <Clock className="h-3.5 w-3.5" />
                  Acceso público en tiempo real
                </Badge>
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Cuenta regresiva de candidaturas
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  Reloj oficial sincronizado con el servidor para el período de
                  elección de representantes estudiantiles de la{" "}
                  {PROJECT_INFO.branchName} ({PROJECT_INFO.period}). No se
                  requiere iniciar sesión para consultar esta información.
                </p>
              </div>
            </FadeIn>

            {/* Reloj principal */}
            <FadeIn delay={0.1}>
              <PeriodCountdown initialSnapshot={snapshot} />
            </FadeIn>

            {/* Fechas oficiales y acciones */}
            <FadeIn delay={0.16} className="grid gap-6 md:grid-cols-2">
            <Card className="bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  Fechas oficiales publicadas
                </CardTitle>
                <CardDescription>
                  Horarios expresados en zona horaria{" "}
                  <strong>{snapshot.timezone}</strong>.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Apertura oficial</p>
                  <p className="font-semibold text-slate-900">
                    {snapshot.configured
                      ? formatGuayaquilDateTime(snapshot.opensAt)
                      : "Pendiente de publicación"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Cierre oficial</p>
                  <p className="font-semibold text-slate-900">
                    {snapshot.configured
                      ? formatGuayaquilDateTime(snapshot.closesAt)
                      : "Pendiente de publicación"}
                  </p>
                </div>
                <p className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                  <span>
                    El formulario solo acepta postulaciones dentro del período
                    activo autorizado. Esta validación se aplica también en el
                    servidor.
                  </span>
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  Compartir enlace oficial
                </CardTitle>
                <CardDescription>
                  Comparte esta cuenta regresiva pública por WhatsApp, redes
                  sociales u otros medios.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <ShareCountdownButtons size="sm" />

                <div className="flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
                  {snapshot.status === "active" ? (
                    <Button asChild size="sm" className="gap-1.5">
                      <Link href="/candidatura">
                        Registrar mi candidatura
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  ) : (
                    <Button asChild variant="outline" size="sm" className="gap-1.5">
                      <Link href="/candidatura">
                        Ir al formulario
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  )}
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/#requisitos-generales">
                      Consultar requisitos
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
            </FadeIn>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
