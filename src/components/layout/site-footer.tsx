import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { PROJECT_INFO } from "@/config/candidacy";

export function SiteFooter() {
  return (
    <footer
      id="contacto"
      className="border-t border-slate-200 bg-[#003554] text-slate-200"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="space-y-4">
            <div className="inline-flex rounded-lg bg-white px-3 py-2 shadow-sm">
              <Image
                src="/logos/ieee-utn-logo-placeholder.svg"
                alt="Logotipo IEEE-UTN"
                width={148}
                height={42}
                className="h-8 w-auto"
              />
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              Plataforma oficial para el registro, recepción y revisión de
              postulaciones de la {PROJECT_INFO.branchName} de la{" "}
              {PROJECT_INFO.institution}.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Navegación
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link
                  href="/candidatura"
                  className="transition-colors hover:text-white"
                >
                  Registrar mi candidatura
                </Link>
              </li>
              <li>
                <Link
                  href="/cuenta-regresiva"
                  className="transition-colors hover:text-white"
                >
                  Consultar cuenta regresiva
                </Link>
              </li>
              <li>
                <Link
                  href="/#requisitos-generales"
                  className="transition-colors hover:text-white"
                >
                  Requisitos de postulación
                </Link>
              </li>
              <li>
                <Link
                  href="/privacidad"
                  className="transition-colors hover:text-white"
                >
                  Política de privacidad y protección de datos
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/login"
                  className="transition-colors hover:text-white"
                >
                  Acceso administrativo
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Información de contacto
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#7BC0E3]" />
                <a
                  href={`mailto:${PROJECT_INFO.contactEmail}`}
                  className="transition-colors hover:text-white"
                >
                  {PROJECT_INFO.contactEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7BC0E3]" />
                <span>{PROJECT_INFO.contactLocation}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-slate-300/90 sm:flex-row sm:items-center">
          <p>
            © {PROJECT_INFO.period} {PROJECT_INFO.branchName}. Todos los
            derechos reservados.
          </p>
          <p>
            Tratamiento de datos conforme a la LOPDP de Ecuador.
          </p>
        </div>
      </div>
    </footer>
  );
}
