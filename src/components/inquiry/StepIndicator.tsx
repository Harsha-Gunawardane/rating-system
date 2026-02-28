
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

interface StepIndicatorProps {
  currentStep: number;
  steps: { number: number; label: string }[];
}

export function StepIndicator({ currentStep, steps }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300",
                currentStep > step.number
                  ? "border-accent bg-accent text-accent-foreground"
                  : currentStep === step.number
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border bg-background text-muted-foreground",
              )}
            >
              {currentStep > step.number ? (
                <Check className="h-5 w-5" />
              ) : (
                <span className="font-semibold">{step.number}</span>
              )}
            </div>
            <span
              className={cn(
                "mt-2 text-xs font-medium",
                currentStep >= step.number
                  ? "text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {step.label}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={cn(
                "mx-2 h-0.5 w-12 md:w-20 transition-all duration-300",
                currentStep > step.number ? "bg-accent" : "bg-border",
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
