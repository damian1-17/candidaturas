"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarClock,
  ExternalLink,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { INSTITUTIONAL_EASE } from "@/components/ui/motion";
import { logoutAdminAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import type { AdministratorProfile } from "@/types/candidacy";

const SIDEBAR_STORAGE_KEY = "ieee_utn_admin_sidebar_collapsed";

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

const ROLE_LABELS: Record<AdministratorProfile["role"], string> = {
  super_admin: "Super Admin",
  admin: "Administrador",
  revisor: "Revisor",
};

export function AdminShell({
  admin,
  children,
}: {
  admin: AdministratorProfile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1");
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignorar
      }
      return next;
    });
  };

  return (
    <div className="flex min-h-screen bg-[#F7F9FC]">
      {/* Sidebar desktop colapsable */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-250 ease-out lg:flex",
          collapsed ? "w-[76px]" : "w-64"
        )}
      >
        <div
          className="institutional-top-stripe h-[3px] w-full shrink-0"
          aria-hidden="true"
        />

        <div
          className={cn(
            "flex items-center border-b border-slate-200/80 py-4",
            collapsed ? "justify-center px-2" : "justify-between px-4"
          )}
        >
          {!collapsed && (
            <Link
              href="/admin/dashboard"
              className="min-w-0 transition-opacity hover:opacity-90"
            >
              <Image
                src="/logos/ieee-utn-logo-placeholder.svg"
                alt="IEEE-UTN"
                width={148}
                height={42}
                className="h-8 w-auto"
              />
              <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                Panel Electoral · 2027
              </p>
            </Link>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expandir menú lateral" : "Contraer menú lateral"}
            title={collapsed ? "Expandir menú" : "Contraer menú"}
            className="h-8 w-8 text-slate-500 hover:text-[#00629B]"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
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
                title={collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00629B]",
                  collapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2.5",
                  active
                    ? "text-[#004B77]"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="admin-active-nav"
                    transition={{ duration: 0.22, ease: INSTITUTIONAL_EASE }}
                    className="absolute inset-0 rounded-lg bg-[#E6F1F7] ring-1 ring-[#CCE2EF]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                {!collapsed && (
                  <span className="relative z-10 truncate">{item.label}</span>
                )}
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-slate-100">
            <Link
              href="/cuenta-regresiva"
              target="_blank"
              title={collapsed ? "Ver reloj público" : undefined}
              className={cn(
                "flex items-center rounded-lg text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100/80 hover:text-[#00629B]",
                collapsed ? "justify-center p-2.5" : "gap-2.5 px-3 py-2"
              )}
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              {!collapsed && <span>Ver reloj público</span>}
            </Link>
          </div>
        </nav>

        <div className="border-t border-slate-200/80 p-3 space-y-2.5">
          {!collapsed && (
            <div className="rounded-lg bg-slate-50 p-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {admin.full_name}
                </p>
              </div>
              <p className="truncate text-[11px] text-slate-500">{admin.email}</p>
              <Badge variant="default" className="text-[10px] px-2 py-0">
                {ROLE_LABELS[admin.role] ?? admin.role}
              </Badge>
            </div>
          )}
          <form action={logoutAdminAction}>
            <Button
              type="submit"
              variant="outline"
              size={collapsed ? "icon" : "sm"}
              title={collapsed ? "Cerrar sesión" : undefined}
              aria-label="Cerrar sesión"
              className={cn(
                collapsed ? "mx-auto flex h-9 w-9" : "w-full justify-start"
              )}
            >
              <LogOut className="h-4 w-4" />
              {!collapsed && <span>Cerrar sesión</span>}
            </Button>
          </form>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar móvil */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md lg:hidden">
          <div className="institutional-top-stripe h-[3px] w-full" aria-hidden="true" />
          <div className="flex items-center justify-between px-4 py-3">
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
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </header>

        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: INSTITUTIONAL_EASE }}
              className="overflow-hidden border-b border-slate-200 bg-white lg:hidden"
            >
              <div className="p-3">
                <nav className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const active =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                          active
                            ? "bg-[#E6F1F7] text-[#004B77] ring-1 ring-[#CCE2EF]"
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
                    <p className="truncate text-xs text-slate-500">
                      {admin.email}
                    </p>
                  </div>
                  <form action={logoutAdminAction}>
                    <Button type="submit" variant="outline" size="sm">
                      <LogOut className="h-4 w-4" />
                      Salir
                    </Button>
                  </form>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: INSTITUTIONAL_EASE }}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
