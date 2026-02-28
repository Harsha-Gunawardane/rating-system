import { useMemo } from "react";
import { ArrowLeft, ArrowRight, RefreshCw, Scale } from "lucide-react";
import { useInquiryStore } from "../../hooks/useInquiryStore";
import { AHP_BASELINE_WEIGHTS, CRITERIA_LABELS, RatingCriteria } from "../../lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import { Label } from "../ui/label";
import { Slider } from "../ui/slider";

export function CriteriaWeightsForm() {
  const { criteriaWeights, setCriteriaWeights, setStep } = useInquiryStore();

  const totalWeight = useMemo(
    () => Object.values(criteriaWeights).reduce((sum, w) => sum + w, 0),
    [criteriaWeights],
  );

  const isValid = Math.abs(totalWeight - 1) < 0.01;

  const handleWeightChange = (key: keyof RatingCriteria, value: number) => {
    setCriteriaWeights({
      ...criteriaWeights,
      [key]: Math.round(value * 100) / 100,
    });
  };

  const handleReset = () => {
    setCriteriaWeights({ ...AHP_BASELINE_WEIGHTS });
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleNext = () => {
    if (isValid) {
      setStep(3);
    }
  };

  const criteriaKeys = Object.keys(criteriaWeights) as (keyof RatingCriteria)[];

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <Card className="border-border/50 shadow-card">
        <CardHeader className="border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Scale className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Customer Priorities</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Adjust criteria weights based on shipment requirements
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset to AHP Baseline
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Weight Total Indicator */}
          <div
            className={cn(
              "flex items-center justify-between p-4 rounded-lg border transition-colors",
              isValid
                ? "bg-success/10 border-success/30 text-success"
                : "bg-destructive/10 border-destructive/30 text-destructive",
            )}
          >
            <span className="font-medium">Total Weight</span>
            <span className="font-bold text-lg">
              {(totalWeight * 100).toFixed(1)}%{" "}
              {isValid ? "✓" : `(must equal 100%)`}
            </span>
          </div>

          {/* Criteria Sliders */}
          <div className="space-y-6">
            {criteriaKeys.map((key) => (
              <div key={key} className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-medium">
                    {CRITERIA_LABELS[key]}
                  </Label>
                  <span className="text-sm font-semibold text-accent tabular-nums">
                    {(criteriaWeights[key] * 100).toFixed(0)}%
                  </span>
                </div>
                <Slider
                  value={[criteriaWeights[key]]}
                  min={0}
                  max={0.5}
                  step={0.01}
                  onValueChange={([value]) => handleWeightChange(key, value)}
                  className="cursor-pointer"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Low Priority</span>
                  <span>High Priority</span>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex justify-between pt-4 border-t border-border/50">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Button
              onClick={handleNext}
              variant="default"
              size="lg"
              disabled={!isValid}
            >
              Run Ranking
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
