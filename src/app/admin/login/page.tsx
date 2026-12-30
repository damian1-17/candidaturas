import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AdminLoginForm } from "@/components/admin/login-form";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { isSupabasePublicConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Acceso administrativo",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string; setup?: string }>;
}) {
  const isConfigured = isSupabasePublicConfigured();
  const params = await searchParams;

  if (isConfigured) {
    const existingAdmin = await getCurrentAdmin();
    if (existingAdmin) {
      redirect("/admin/dashboard");
    }
  }

  let initialMessage: string | null = null;
  if (params.error === "unauthorized") {
    initialMessage =
      "Tu sesión no cuenta con permisos administrativos autorizados.";
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#F7F9FC] px-4 py-12">
      <div
        className="institutional-top-stripe fixed inset-x-0 top-0 h-[3px]"
        aria-hidden="true"
      />
      <div
        className="bg-ieee-grid pointer-events-none fixed inset-0 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 shadow-card">
            <Image
              src="/logos/ieee-utn-logo-placeholder.svg"
              alt="Logotipo IEEE-UTN"
              width={180}
              height={52}
              priority
              className="h-10 w-auto"
            />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Panel Administrativo
            </h1>
            <p className="text-sm text-slate-600">
              Candidaturas IEEE-UTN 2027 · Acceso exclusivo para la comisión
              electoral
            </p>
          </div>
        </div>

        <Card className="border-slate-200/90 bg-white shadow-elevated">
          <CardHeader className="pb-4">
            <div className="mb-1 flex items-center gap-2 text-sm font-medium text-[#00629B]">
              <ShieldCheck className="h-4 w-4" />
              Autenticación segura
            </div>
            <CardTitle>Iniciar sesión</CardTitle>
            <CardDescription>
              Ingresa las credenciales autorizadas por el administrador. No se
              permite el registro público de cuentas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AdminLoginForm
              isConfigured={isConfigured}
              redirectTo={params.redirect}
              initialMessage={initialMessage}
            />
          </CardContent>
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#00629B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al portal público
          </Link>
        </div>
      </div>
    </div>
  );
}
