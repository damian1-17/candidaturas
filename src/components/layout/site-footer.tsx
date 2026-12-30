import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { PROJECT_INFO } from "@/config/candidacy";

export function SiteFooter() {
  return (
    <footer
      id="contacto"
      className="border-t border-slate-200 bg-slate-50 text-slate-600"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              {PROJECT_INFO.title}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Plataforma institucional de recepción y revisión de postulaciones
              para la {PROJECT_INFO.branchName} de la{" "}
              {PROJECT_INFO.institution}.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Enlaces</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/candidatura" className="hover:text-[#00629B]">
                  Registrar mi candidatura
                </Link>
              </li>
              <li>
                <Link href="/cuenta-regresiva" className="hover:text-[#00629B]">
                  Consultar cuenta regresiva
                </Link>
              </li>
              <li>
                <Link
                  href="/#requisitos-generales"
                  className="hover:text-[#00629B]"
                >
                  Requisitos de postulación
                </Link>
              </li>
              <li>
                <Link href="/privacidad" className="hover:text-[#00629B]">
                  Política de privacidad y protección de datos
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-[#00629B]">
                  Acceso administrativo
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Información de contacto
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                <a
                  href={`mailto:${PROJECT_INFO.contactEmail}`}
                  className="hover:text-[#00629B]"
                >
                  {PROJECT_INFO.contactEmail}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                <span>{PROJECT_INFO.contactLocation}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {PROJECT_INFO.period} {PROJECT_INFO.branchName}. Todos los
            derechos reservados.
          </p>
          <p>
            El tratamiento de datos se realiza conforme a la LOPDP de Ecuador.
          </p>
        </div>
      </div>
    </footer>
  );
}
