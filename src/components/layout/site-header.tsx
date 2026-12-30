"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, ShieldCheck, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { INSTITUTIONAL_EASE } from "@/components/ui/motion";

const PUBLIC_LINKS = [
  { href: "/#requisitos-generales", label: "Requisitos" },
  { href: "/#cargos", label: "Cargos" },
  { href: "/#documentacion", label: "Documentación" },
  { href: "/cuenta-regresiva", label: "Cuenta regresiva" },
];

export function SiteHeader({
  showCta = true,
  compact = false,
}: {
  showCta?: boolean;
  compact?: boolean;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/92 backdrop-blur-md">
      <div className="institutional-top-stripe h-[3px] w-full" aria-hidden="true" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00629B]"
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
            <>
              <span
                className="hidden h-7 w-px bg-slate-200 sm:block"
                aria-hidden="true"
              />
              <Image
                src="/logos/ieee-logo-placeholder.svg"
                alt="Logotipo IEEE"
                width={120}
                height={40}
                priority
                className="hidden h-7 w-auto sm:block"
              />
            </>
          )}
        </Link>

        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-1.5 sm:gap-2"
        >
          <div className="hidden items-center gap-1 md:flex">
            {PUBLIC_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-[#F2F7FB] hover:text-[#00629B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00629B]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <Link
            href="/admin/login"
            className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00629B] sm:inline-flex"
          >
            <ShieldCheck className="h-4 w-4 text-[#00629B]" />
            <span>Admin</span>
          </Link>

          {showCta && (
            <Button
              asChild
              size="sm"
              className="hidden sm:inline-flex sm:h-9 sm:px-4"
            >
              <Link href="/candidatura">Postularme</Link>
            </Button>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </nav>
      </div>

      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: INSTITUTIONAL_EASE }}
            className="overflow-hidden border-t border-slate-200 bg-white md:hidden"
          >
            <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
              {PUBLIC_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#F2F7FB] hover:text-[#00629B]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <ShieldCheck className="h-4 w-4 text-[#00629B]" />
                Panel administrativo
              </Link>
              {showCta && (
                <Button asChild className="mt-2 w-full">
                  <Link
                    href="/candidatura"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Registrar mi candidatura
                  </Link>
                </Button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
