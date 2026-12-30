"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { INSTITUTIONAL_EASE } from "@/components/ui/motion";
import { cn } from "@/lib/utils";

export interface WizardStep {
  number: number;
  title: string;
  shortTitle: string;
}

export const WIZARD_STEPS: ReadonlyArray<WizardStep> = [
  { number: 1, title: "Información personal", shortTitle: "Personal" },
  { number: 2, title: "Requisitos generales", shortTitle: "Requisitos" },
  { number: 3, title: "Candidatura", shortTitle: "Cargo" },
  { number: 4, title: "Documentación", shortTitle: "PDFs" },
  { number: 5, title: "Resumen y envío", shortTitle: "Envío" },
];

export function StepIndicator({
  currentStep,
  completedSteps,
  onStepClick,
}: {
  currentStep: number;
  completedSteps: number[];
  onStepClick?: (step: number) => void;
}) {
  const progressPct = ((currentStep - 1) / (WIZARD_STEPS.length - 1)) * 100;

  return (
    <nav aria-label="Progreso de inscripción" className="w-full">
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-3">
        {WIZARD_STEPS.map((step) => {
          const isActive = step.number === currentStep;
          const isDone =
            completedSteps.includes(step.number) && step.number !== currentStep;
          const canClick =
            onStepClick &&
            (step.number < currentStep || completedSteps.includes(step.number));

          return (
            <li key={step.number} className="flex flex-col items-center">
              <button
                type="button"
                disabled={!canClick}
                onClick={() => canClick && onStepClick?.(step.number)}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "group flex w-full flex-col items-center gap-2 rounded-xl p-2 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00629B]",
                  canClick
                    ? "cursor-pointer hover:bg-[#F2F7FB]"
                    : "cursor-default"
                )}
              >
                <motion.span
                  animate={{ scale: isActive ? 1.06 : 1 }}
                  transition={{ duration: 0.2, ease: INSTITUTIONAL_EASE }}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors",
                    isActive
                      ? "border-[#00629B] bg-[#00629B] text-white shadow-sm ring-4 ring-[#E6F1F7]"
                      : isDone
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-300 bg-white text-slate-500"
                  )}
                >
                  {isDone ? (
                    <Check className="h-4 w-4 stroke-[2.75]" />
                  ) : (
                    step.number
                  )}
                </motion.span>
                <span
                  className={cn(
                    "hidden text-xs font-medium transition-colors sm:block",
                    isActive
                      ? "font-semibold text-[#004B77]"
                      : isDone
                        ? "text-emerald-700"
                        : "text-slate-500"
                  )}
                >
                  {step.title}
                </span>
                <span
                  className={cn(
                    "text-[11px] font-medium transition-colors sm:hidden",
                    isActive
                      ? "font-semibold text-[#004B77]"
                      : isDone
                        ? "text-emerald-700"
                        : "text-slate-500"
                  )}
                >
                  {step.shortTitle}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
        <motion.div
          className="h-full rounded-full bg-[#00629B]"
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.35, ease: INSTITUTIONAL_EASE }}
        />
      </div>
    </nav>
  );
}
