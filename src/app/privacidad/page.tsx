import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Card, CardContent } from "@/components/ui/card";
import { PROJECT_INFO } from "@/config/candidacy";

export const metadata = {
  title: "Política de Privacidad",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#00629B] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </Link>

        <Card className="bg-white">
          <CardContent className="space-y-6 p-6 sm:p-10">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Política de Privacidad y Tratamiento de Datos Personales
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  {PROJECT_INFO.title} · Ley Orgánica de Protección de Datos
                  Personales (LOPDP) de Ecuador
                </p>
              </div>
            </div>

            <div className="space-y-4 text-sm leading-relaxed text-slate-700">
              <section className="space-y-1.5">
                <h2 className="text-base font-semibold text-slate-900">
                  1. Responsable del tratamiento
                </h2>
                <p>
                  La comisión responsable del proceso electoral de la{" "}
                  {PROJECT_INFO.branchName} de la {PROJECT_INFO.institution}{" "}
                  recopila y custodia los datos registrados en esta plataforma.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-semibold text-slate-900">
                  2. Finalidad
                </h2>
                <p>
                  Los datos personales (nombres, apellidos, cédula, correo
                  institucional, teléfono, carrera y semestre) y los documentos
                  PDF adjuntos se utilizan exclusivamente para gestionar,
                  verificar y auditar las candidaturas del período de gestión
                  2027.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-semibold text-slate-900">
                  3. Minimización y confidencialidad
                </h2>
                <p>
                  Únicamente se solicitan los datos indispensables para validar
                  el cumplimiento de los requisitos electorales. Los documentos
                  adjuntos se almacenan en un repositorio privado de acceso
                  restringido; ningún archivo es accesible públicamente.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-semibold text-slate-900">
                  4. Acceso y seguridad
                </h2>
                <p>
                  Solo el personal administrativo previamente autorizado por la
                  comisión electoral puede consultar los expedientes de
                  postulación mediante autenticación segura y enlaces temporales
                  de corta duración. Toda revisión o cambio de estado queda
                  registrado en un historial de auditoría.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-semibold text-slate-900">
                  5. Derechos del titular
                </h2>
                <p>
                  El estudiante puede solicitar información, rectificación o
                  consultas sobre el tratamiento de sus datos escribiendo a{" "}
                  <a
                    href={`mailto:${PROJECT_INFO.contactEmail}`}
                    className="font-medium text-[#00629B] hover:underline"
                  >
                    {PROJECT_INFO.contactEmail}
                  </a>
                  .
                </p>
              </section>
            </div>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
