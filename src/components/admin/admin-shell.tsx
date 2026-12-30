"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { logoutAdminAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import type { AdministratorProfile } from "@/types/candidacy";

const NAV_ITEMS = [
  {
    href: "/admin/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/admin/candidaturas",
    label: "Candidaturas",
    icon: FileSpreadsheet,
  },
  {
    href: "/admin/periodo",
    label: "Período de candidaturas",
    icon: CalendarClock,
  },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: AdministratorProfile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="border-b border-slate-200 px-5 py-4">
          <Link href="/admin/dashboard" className="block">
            <Image
              src="/logos/ieee-utn-logo-placeholder.svg"
              alt="IEEE-UTN"
              width={160}
              height={46}
              className="h-9 w-auto"
            />
          </Link>
          <p className="mt-2 text-xs font-medium text-slate-500">
            Panel Administrativo · 2027
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Menú administrativo">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#E6F1F7] text-[#004B77]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-3">
          <div className="space-y-0.5">
            <p className="truncate text-sm font-semibold text-slate-900">
              {admin.full_name}
            </p>
            <p className="truncate text-xs text-slate-500">{admin.email}</p>
          </div>
          <form action={logoutAdminAction}>
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="w-full justify-start"
            >
              <LogOut className="h-4 w-4" />
              Cerrar sesión
            </Button>
          </form>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar móvil */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <Image
              src="/logos/ieee-utn-logo-placeholder.svg"
              alt="IEEE-UTN"
              width={140}
              height={40}
              className="h-8 w-auto"
            />
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Abrir menú"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </header>

        {mobileOpen && (
          <div className="border-b border-slate-200 bg-white p-3 lg:hidden">
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[#E6F1F7] text-[#004B77]"
                        : "text-slate-600 hover:bg-slate-100"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
              <div className="min-w-0 pr-2">
                <p className="truncate text-sm font-medium text-slate-900">
                  {admin.full_name}
                </p>
                <p className="truncate text-xs text-slate-500">{admin.email}</p>
              </div>
              <form action={logoutAdminAction}>
                <Button type="submit" variant="outline" size="sm">
                  <LogOut className="h-4 w-4" />
                  Salir
                </Button>
              </form>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
