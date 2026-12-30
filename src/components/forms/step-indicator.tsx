import { Check } from "lucide-react";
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
  return (
    <nav aria-label="Progreso de inscripción" className="w-full">
      <ol className="grid grid-cols-5 gap-2 sm:gap-3">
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
                className={cn(
                  "group flex w-full flex-col items-center gap-2 rounded-lg p-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00629B]",
                  canClick ? "cursor-pointer hover:bg-slate-50" : "cursor-default"
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors",
                    isActive
                      ? "border-[#00629B] bg-[#00629B] text-white shadow-sm"
                      : isDone
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-300 bg-white text-slate-500"
                  )}
                >
                  {isDone ? (
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  ) : (
                    step.number
                  )}
                </span>
                <span
                  className={cn(
                    "hidden text-xs font-medium sm:block",
                    isActive
                      ? "text-[#00629B]"
                      : isDone
                        ? "text-emerald-700"
                        : "text-slate-500"
                  )}
                >
                  {step.title}
                </span>
                <span
                  className={cn(
                    "text-[11px] font-medium sm:hidden",
                    isActive
                      ? "text-[#00629B]"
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
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-[#00629B] transition-all duration-300"
          style={{
            width: `${((currentStep - 1) / (WIZARD_STEPS.length - 1)) * 100}%`,
          }}
        />
      </div>
    </nav>
  );
}
