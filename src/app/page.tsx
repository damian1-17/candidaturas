import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Layers,
  Mail,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PeriodCountdown } from "@/components/period/period-countdown";
import { ShareCountdownButtons } from "@/components/period/share-countdown-buttons";
import {
  FadeIn,
  StaggerGroup,
  StaggerItem,
} from "@/components/ui/motion";
import { getPublicPeriodSnapshot } from "@/lib/period/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AFFINITY_GROUPS,
  CHAPTER_AND_GROUP_POSITIONS,
  DOCUMENT_DEFINITIONS,
  GENERAL_REQUIREMENTS,
  PROJECT_INFO,
  RAMA_POSITIONS,
  RAMA_SPECIFIC_REQUIREMENTS,
  SEVENTH_SEMESTER_REQUIREMENT,
  TECHNICAL_CHAPTERS,
} from "@/config/candidacy";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const periodSnapshot = await getPublicPeriodSnapshot();

  const summaryItems = [
    {
      icon: Building2,
      value: "1 Rama",
      label: "6 cargos directivos generales",
    },
    {
      icon: Layers,
      value: "5 Capítulos",
      label: "PES, EMBS, ComSoc, CS y GRSS",
    },
    {
      icon: Users,
      value: "2 Grupos",
      label: "SIGHT y Women in Engineering",
    },
    {
      icon: ShieldCheck,
      value: "100% Digital",
      label: "Expedientes seguros y auditados",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero institucional */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-[#F7F9FC]">
          <div
            className="bg-ieee-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black_30%,transparent_78%)]"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="max-w-3xl space-y-6">
              <FadeIn delay={0.02} y={10}>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="rounded-xl border border-slate-200/90 bg-white px-3 py-2 shadow-card">
                    <Image
                      src="/logos/ieee-logo-placeholder.svg"
                      alt="Logotipo de IEEE"
                      width={138}
                      height={44}
                      className="h-8 w-auto sm:h-9"
                    />
                  </div>
                  <div className="rounded-xl border border-slate-200/90 bg-white px-3 py-2 shadow-card">
                    <Image
                      src="/logos/ieee-utn-logo-placeholder.svg"
                      alt="Logotipo de IEEE-UTN"
                      width={162}
                      height={44}
                      className="h-8 w-auto sm:h-9"
                    />
                  </div>
                  <Badge className="border border-[#CCE2EF] bg-[#E6F1F7] px-3 py-1 text-xs font-semibold text-[#004B77]">
                    Período de gestión 2027
                  </Badge>
                </div>
              </FadeIn>

              <FadeIn delay={0.08} y={14}>
                <div className="space-y-3">
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
                    {PROJECT_INFO.title}
                  </h1>
                  <p className="text-lg font-medium text-[#00629B] sm:text-xl">
                    {PROJECT_INFO.subtitle}
                  </p>
                </div>
              </FadeIn>

              <FadeIn delay={0.14} y={14}>
                <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
                  Portal oficial para centralizar el registro, recepción y
                  revisión de postulaciones a los cargos directivos de la Rama
                  Estudiantil IEEE de la Universidad Técnica del Norte, sus
                  Capítulos Técnicos y Grupos de Afinidad.
                </p>
              </FadeIn>

              <FadeIn delay={0.2} y={12}>
                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                  <Button asChild size="lg" className="group gap-2 shadow-sm">
                    <Link href="/candidatura">
                      Registrar mi candidatura
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="#requisitos-generales">
                      Consultar requisitos
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="ghost"
                    size="lg"
                    className="gap-2 text-[#00629B] hover:bg-[#E6F1F7] hover:text-[#004B77]"
                  >
                    <Link href="/cuenta-regresiva">
                      <Clock className="h-4 w-4" />
                      Consultar cuenta regresiva
                    </Link>
                  </Button>
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Una sola candidatura por estudiante con correo institucional (
                  {PROJECT_INFO.emailDomain}). El envío del formulario no
                  implica aprobación automática.
                </p>
              </FadeIn>
            </div>

            {periodSnapshot.configured && (
              <FadeIn delay={0.26} y={16} className="mt-10 max-w-4xl space-y-3">
                <PeriodCountdown initialSnapshot={periodSnapshot} compact />
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <Link
                    href="/cuenta-regresiva"
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#00629B] hover:underline"
                  >
                    <Clock className="h-4 w-4" />
                    Consultar cuenta regresiva en pantalla completa
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <ShareCountdownButtons size="sm" variant="compact" />
                </div>
              </FadeIn>
            )}

            {/* Resumen del proceso electoral */}
            <StaggerGroup
              inView={false}
              stagger={0.07}
              className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              {summaryItems.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.value}>
                    <div className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-white/95 p-4 shadow-card">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">
                          {item.value}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {item.label}
                        </p>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        </section>

        {/* Requisitos Generales */}
        <section
          id="requisitos-generales"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20"
        >
          <FadeIn inView className="mb-10 max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00629B]">
              Elegibilidad general
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Requisitos generales
            </h2>
            <p className="text-slate-600">
              Todos los estudiantes que deseen postularse deberán cumplir y
              declarar los siguientes requisitos oficiales.
            </p>
          </FadeIn>

          <StaggerGroup className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {GENERAL_REQUIREMENTS.map((req) => (
              <StaggerItem key={req.code} className="h-full">
                <Card className="h-full border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00629B]/30 hover:shadow-card-hover">
                  <CardHeader className="pb-3">
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base">{req.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {req.description}
                    </p>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>

        {/* Requisitos Específicos */}
        <section
          id="requisitos-especificos"
          className="border-y border-slate-200 bg-[#F7F9FC]"
        >
          <div className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20">
            <FadeIn inView className="mb-10 max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00629B]">
                Condiciones por categoría y cargo
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Requisitos específicos
              </h2>
              <p className="text-slate-600">
                Condiciones adicionales que aplican exclusivamente según el
                semestre del candidato, el organismo o el cargo seleccionado.
              </p>
            </FadeIn>

            <div className="grid gap-6 md:grid-cols-2">
              <FadeIn inView delay={0.04} className="h-full">
                <Card className="h-full border-amber-200/90 bg-white">
                  <CardHeader>
                    <div className="mb-2 flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                        <ShieldAlert className="h-5 w-5" />
                      </div>
                      <Badge variant="warning">Séptimo semestre</Badge>
                    </div>
                    <CardTitle>{SEVENTH_SEMESTER_REQUIREMENT.title}</CardTitle>
                    <CardDescription>
                      Aplica únicamente a estudiantes que cursan actualmente
                      séptimo semestre.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-600">
                    <p>{SEVENTH_SEMESTER_REQUIREMENT.description}</p>
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-amber-900">
                      Deberán adjuntar obligatoriamente una{" "}
                      <strong>carta de compromiso firmada</strong> en formato
                      PDF.
                    </p>
                  </CardContent>
                </Card>
              </FadeIn>

              <FadeIn inView delay={0.08} className="h-full">
                <Card className="h-full border-[#CCE2EF] bg-white">
                  <CardHeader>
                    <div className="mb-2 flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
                        <Award className="h-5 w-5" />
                      </div>
                      <Badge>Rama Estudiantil</Badge>
                    </div>
                    <CardTitle>
                      Cargos de la Rama Estudiantil IEEE-UTN
                    </CardTitle>
                    <CardDescription>
                      Aplica a todos los cargos de la Rama Estudiantil
                      (Presidente, Vicepresidente, Secretario, Tesorero, Web
                      Master y Coordinador de Membresías). No aplica a Capítulos
                      Técnicos ni Grupos de Afinidad.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-600">
                    <ul className="space-y-2.5">
                      {RAMA_SPECIFIC_REQUIREMENTS.map((req) => (
                        <li key={req.code} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                          <span>
                            <strong className="text-slate-800">
                              {req.title}:
                            </strong>{" "}
                            {req.description}
                          </span>
                        </li>
                      ))}
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                        <span>
                          <strong className="text-slate-800">
                            Antigüedad en IEEE:
                          </strong>{" "}
                          Al menos 12 meses de pertenencia contados desde la
                          fecha de inicio de membresía.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                        <span>
                          <strong className="text-slate-800">
                            Experiencia en liderazgo y organización:
                          </strong>{" "}
                          Haber liderado proyectos/eventos en clubes académicos
                          o sido organizador/coorganizador de proyectos
                          universitarios.
                        </span>
                      </li>
                    </ul>
                    <p className="rounded-lg border border-[#CCE2EF] bg-[#E6F1F7] px-3.5 py-2.5 text-[#003554]">
                      Además, deberán registrar los datos de su participación y
                      adjuntar la <strong>evidencia documental en PDF</strong>.
                    </p>
                  </CardContent>
                </Card>
              </FadeIn>

              <FadeIn inView delay={0.12} className="md:col-span-2">
                <Card className="border-slate-200/90 bg-white">
                  <CardHeader>
                    <div className="mb-2 flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
                        <Layers className="h-5 w-5" />
                      </div>
                      <Badge variant="secondary">
                        Capítulos Técnicos y Grupos de Afinidad
                      </Badge>
                    </div>
                    <CardTitle>
                      Requisitos adicionales para Capítulos y Grupos de Afinidad
                    </CardTitle>
                    <CardDescription>
                      Aplican según el cargo seleccionado dentro de PES, EMBS,
                      ComSoc, CS, GRSS, SIGHT y WIE.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4 text-sm text-slate-600 md:grid-cols-2">
                    <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                      <p className="font-semibold text-slate-900">
                        Todos los cargos
                      </p>
                      <p className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                        <span>
                          <strong>Antigüedad en IEEE:</strong> Mínimo 6 meses de
                          pertenencia a partir de la fecha de inicio de
                          membresía (vigente hasta el 31 de diciembre de 2027).
                        </span>
                      </p>
                    </div>
                    <div className="space-y-1.5 rounded-xl border border-[#CCE2EF] bg-[#F2F7FB] p-4">
                      <p className="font-semibold text-[#003554]">
                        Exclusivo para Presidente
                      </p>
                      <ul className="space-y-1.5">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                          <span>
                            <strong>Participación institucional:</strong>{" "}
                            Asistencia o apoyo logístico en al menos un evento
                            interno de IEEE-UTN.
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00629B]" />
                          <span>
                            <strong>
                              Experiencia y representación institucional:
                            </strong>{" "}
                            Haber ejercido un cargo o función de representación
                            o responsabilidad dentro de IEEE.
                          </span>
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* Cargos Disponibles */}
        <section
          id="cargos"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20"
        >
          <FadeIn inView className="mb-10 max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00629B]">
              Estructura organizativa
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Cargos disponibles
            </h2>
            <p className="text-slate-600">
              Estructura organizativa habilitada para la elección de
              representantes estudiantiles del período 2027.
            </p>
          </FadeIn>

          <StaggerGroup className="grid gap-6 lg:grid-cols-3">
            {/* Rama Estudiantil */}
            <StaggerItem className="h-full">
              <Card className="flex h-full flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00629B]/30 hover:shadow-card-hover">
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <CardTitle>Rama Estudiantil IEEE-UTN</CardTitle>
                  <CardDescription>
                    6 cargos directivos disponibles.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <ul className="space-y-2 text-sm text-slate-700">
                    {RAMA_POSITIONS.map((pos, idx) => (
                      <li
                        key={pos}
                        className="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6F1F7] text-[11px] font-semibold text-[#00629B]">
                          {idx + 1}
                        </span>
                        <span className="font-medium">{pos}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </StaggerItem>

            {/* Capítulos Técnicos */}
            <StaggerItem className="h-full">
              <Card className="flex h-full flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00629B]/30 hover:shadow-card-hover">
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
                    <Layers className="h-5 w-5" />
                  </div>
                  <CardTitle>Capítulos Técnicos</CardTitle>
                  <CardDescription>
                    5 capítulos con 5 cargos cada uno.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-5">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Capítulos habilitados
                    </p>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {TECHNICAL_CHAPTERS.map((ch) => (
                        <li key={ch.value} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00629B]" />
                          <span>{ch.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-slate-200 pt-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Cargos por capítulo
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {CHAPTER_AND_GROUP_POSITIONS.map((pos) => (
                        <Badge key={pos} variant="secondary">
                          {pos}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>

            {/* Grupos de Afinidad */}
            <StaggerItem className="h-full">
              <Card className="flex h-full flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00629B]/30 hover:shadow-card-hover">
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
                    <Users className="h-5 w-5" />
                  </div>
                  <CardTitle>Grupos de Afinidad</CardTitle>
                  <CardDescription>
                    2 grupos con 5 cargos cada uno.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-5">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Grupos habilitados
                    </p>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {AFFINITY_GROUPS.map((grp) => (
                        <li key={grp.value} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00629B]" />
                          <span>{grp.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-slate-200 pt-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Cargos por grupo
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {CHAPTER_AND_GROUP_POSITIONS.map((pos) => (
                        <Badge key={pos} variant="secondary">
                          {pos}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          </StaggerGroup>
        </section>

        {/* Documentación Requerida */}
        <section
          id="documentacion"
          className="border-t border-slate-200 bg-[#F7F9FC]"
        >
          <div className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20">
            <FadeIn inView className="mb-10 max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00629B]">
                Expediente digital
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Documentación requerida
              </h2>
              <p className="text-slate-600">
                Todos los documentos deben cargarse en formato PDF. El sistema
                solicitará automáticamente los anexos condicionales que
                correspondan a tu postulación.
              </p>
            </FadeIn>

            <StaggerGroup className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Object.values(DOCUMENT_DEFINITIONS).map((doc) => (
                <StaggerItem key={doc.type} className="h-full">
                  <Card className="h-full bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00629B]/30 hover:shadow-card-hover">
                    <CardHeader className="pb-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
                          <FileText className="h-5 w-5" />
                        </div>
                        {doc.conditionalBadge ? (
                          <Badge variant="warning">{doc.conditionalBadge}</Badge>
                        ) : (
                          <Badge variant="success">Obligatorio</Badge>
                        )}
                      </div>
                      <CardTitle className="text-base">
                        {doc.numberLabel}. {doc.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed text-slate-600">
                        {doc.description}
                      </p>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGroup>

            {/* Banner CTA institucional */}
            <FadeIn inView delay={0.08}>
              <div className="mt-12 overflow-hidden rounded-2xl border border-[#CCE2EF] bg-white shadow-card-hover">
                <div className="institutional-top-stripe h-[3px] w-full" aria-hidden="true" />
                <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 md:flex-row md:items-center">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#00629B]">
                      <FileCheck2 className="h-4 w-4" />
                      Postulación en 5 pasos
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">
                      ¿Listo para registrar tu candidatura?
                    </h3>
                    <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                      Ten lista tu fotografía personal y tus documentos en PDF
                      antes de comenzar. Para consultas sobre el proceso
                      electoral, comunícate a través de los canales oficiales.
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-[#00629B]" />
                        {PROJECT_INFO.contactEmail}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#00629B]" />
                        {PROJECT_INFO.contactLocation}
                      </span>
                    </div>
                  </div>
                  <Button
                    asChild
                    size="lg"
                    className="group shrink-0 gap-2 shadow-sm"
                  >
                    <Link href="/candidatura">
                      Registrar mi candidatura
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
