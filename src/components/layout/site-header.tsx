import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SiteHeader({
  showCta = true,
  compact = false,
}: {
  showCta?: boolean;
  compact?: boolean;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00629B] rounded-md"
        >
          <Image
            src="/logos/ieee-utn-logo-placeholder.svg"
            alt="Logotipo IEEE-UTN"
            width={156}
            height={44}
            priority
            className="h-9 w-auto sm:h-10"
          />
          {!compact && (
            <Image
              src="/logos/ieee-logo-placeholder.svg"
              alt="Logotipo IEEE"
              width={132}
              height={44}
              priority
              className="hidden h-9 w-auto sm:block"
            />
          )}
        </Link>

        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-2 sm:gap-4"
        >
          <Link
            href="/#requisitos-generales"
            className="hidden text-sm font-medium text-slate-600 hover:text-[#00629B] md:inline-block"
          >
            Requisitos
          </Link>
          <Link
            href="/#cargos"
            className="hidden text-sm font-medium text-slate-600 hover:text-[#00629B] md:inline-block"
          >
            Cargos
          </Link>
          <Link
            href="/#documentacion"
            className="hidden text-sm font-medium text-slate-600 hover:text-[#00629B] md:inline-block"
          >
            Documentación
          </Link>
          <Link
            href="/cuenta-regresiva"
            className="hidden text-sm font-medium text-slate-600 hover:text-[#00629B] lg:inline-block"
          >
            Cuenta regresiva
          </Link>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4 text-[#00629B]" />
            <span className="hidden sm:inline">Administración</span>
          </Link>
          {showCta && (
            <Button asChild size="sm" className="sm:h-10 sm:px-4 sm:text-sm">
              <Link href="/candidatura">Registrar candidatura</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
