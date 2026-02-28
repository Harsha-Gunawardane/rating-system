// components/feedback/AddFeedbackDialog_Updated.tsx
// Updated to show rating changes after feedback submission

import { useState } from "react";
import {
  MessageSquare,
  Loader2,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Agent } from "../../lib/types";
import {
  feedbackAPI,
  IncidentFlags,
  FeedbackResponse,
} from "../../api/feedback";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Badge } from "../ui/badge";
import { SHIPMENT_MODES, INCOTERMS } from "../../lib/types";

interface AddFeedbackDialogProps {
  agent: Agent;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const initialIncidentFlags: IncidentFlags = {
  delay: false,
  damage: false,
  billingIssues: false,
  communicationIssues: false,
  documentationIssues: false,
  missedCutoff: false,
};

const CRITERIA_LABELS: Record<string, string> = {
  cost: "Cost Competitiveness",
  on_time: "On-Time Delivery",
  reliability: "Reliability",
  transparency: "Transparency",
  service: "Service Quality",
  flexibility: "Flexibility & Communication",
};

export function AddFeedbackDialog({
  agent,
  open,
  onOpenChange,
  onSuccess,
}: AddFeedbackDialogProps) {
  const [mode, setMode] = useState<"LCL" | "FCL" | "Air" | "Courier">("FCL");
  const [incoterm, setIncoterm] = useState("FOB");
  const [route, setRoute] = useState("");
  const [date, setDate] = useState("");
  const [incidentFlags, setIncidentFlags] =
    useState<IncidentFlags>(initialIncidentFlags);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<FeedbackResponse | null>(null);

  const handleIncidentChange = (key: keyof IncidentFlags, checked: boolean) => {
    setIncidentFlags((prev) => ({
      ...prev,
      [key]: checked,
    }));
  };

  const resetForm = () => {
    setMode("FCL");
    setIncoterm("FOB");
    setRoute("");
    setDate("");
    setIncidentFlags(initialIncidentFlags);
    setComment("");
    setResult(null);
  };

  const handleSubmit = async () => {
    // Validation
    if (!route.trim()) {
      toast.error("Please enter a route");
      return;
    }

    if (comment.trim().length < 10) {
      toast.error("Please provide detailed comments (at least 10 characters)");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await feedbackAPI.createFeedback({
        agentId: agent.id,
        mode,
        incoterm,
        route: route.trim(),
        date: date || undefined,
        incidentFlags,
        detailedComment: comment.trim(),
      });

      setResult(response);
      toast.success("Feedback saved and ratings updated!");
      onSuccess?.();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to save feedback";
      toast.error(message);
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onOpenChange(false);
  };

  const getRatingChange = (previous: number, current: number) => {
    const diff = current - previous;
    if (Math.abs(diff) < 0.01) return null;
    if (diff > 0)
      return { icon: TrendingUp, color: "text-success", value: diff };
    return { icon: TrendingDown, color: "text-destructive", value: diff };
  };

  const getSentimentLabel = (score: number) => {
    if (score > 0.5)
      return {
        label: "Very Positive",
        color: "bg-success text-success-foreground",
      };
    if (score > 0.1)
      return {
        label: "Positive",
        color: "bg-success/70 text-success-foreground",
      };
    if (score > -0.1)
      return {
        label: "Neutral",
        color: "bg-secondary text-secondary-foreground",
      };
    if (score > -0.5)
      return {
        label: "Negative",
        color: "bg-destructive/70 text-destructive-foreground",
      };
    return {
      label: "Very Negative",
      color: "bg-destructive text-destructive-foreground",
    };
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Past Shipment Feedback: {agent.name}</DialogTitle>
        </DialogHeader>

        {!result ? (
          /* Feedback Form */
          <div className="space-y-5 py-2">
            {/* Mode & Incoterm */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="mode">Mode</Label>
                <Select
                  value={mode}
                  onValueChange={(value: "LCL" | "FCL" | "Air" | "Courier") => setMode(value)}
                >
                  <SelectTrigger id="mode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SHIPMENT_MODES.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m === "LCL"
                          ? "Sea - LCL"
                          : m === "FCL"
                            ? "Sea - FCL"
                            : m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="incoterm">Incoterm</Label>
                <Select value={incoterm} onValueChange={setIncoterm}>
                  <SelectTrigger id="incoterm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INCOTERMS.map((term) => (
                      <SelectItem key={term} value={term}>
                        {term}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Route & Date */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="route">Route</Label>
                <Input
                  id="route"
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  placeholder="Shanghai → Colombo"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date (optional)</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>

            {/* Incident Flags */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-base">
                <AlertCircle className="h-4 w-4 text-warning" />
                Incident Flags
              </Label>

              <div className="grid grid-cols-3 gap-y-3 gap-x-4">
                {Object.entries({
                  delay: "Delay",
                  damage: "Damage",
                  billingIssues: "Billing issues",
                  communicationIssues: "Communication issues",
                  documentationIssues: "Documentation issues",
                  missedCutoff: "Missed cut-off",
                }).map(([key, label]) => (
                  <div key={key} className="flex items-center space-x-2">
                    <Checkbox
                      id={key}
                      checked={incidentFlags[key as keyof IncidentFlags]}
                      onCheckedChange={(checked) =>
                        handleIncidentChange(
                          key as keyof IncidentFlags,
                          checked as boolean,
                        )
                      }
                    />
                    <Label
                      htmlFor={key}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-2">
              <Label htmlFor="comment" className="text-base">
                Detailed Scenario / Comments{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Describe the shipment experience in detail. Include what went well, any issues encountered, response times, communication quality, etc."
                rows={6}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                Provide detailed feedback for accurate AI rating generation
              </p>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={
                  isSubmitting || !route.trim() || comment.trim().length < 10
                }
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Calculate & Save
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          /* Results View */
          <div className="space-y-6 py-4">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success/10 mb-4">
                <Sparkles className="h-8 w-8 text-success" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                Feedback Processed!
              </h3>
              <p className="text-sm text-muted-foreground">
                Ratings have been automatically updated using AI analysis
              </p>
            </div>

            {/* Sentiment Analysis */}
            {result.sentimentScore !== undefined && (
              <div className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">Sentiment Analysis</h4>
                  <Badge
                    className={getSentimentLabel(result.sentimentScore).color}
                  >
                    {getSentimentLabel(result.sentimentScore).label}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        result.sentimentScore >= 0
                          ? "bg-success"
                          : "bg-destructive"
                      }`}
                      style={{
                        width: `${((result.sentimentScore + 1) / 2) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-mono">
                    {result.sentimentScore.toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            {/* Rating Changes */}
            <div className="border border-border rounded-lg p-4">
              <h4 className="font-medium mb-4">Rating Changes</h4>
              <div className="space-y-2">
                {Object.entries(CRITERIA_LABELS).map(([key, label]) => {
                  const previous = result.ratingChanges.previous[key];
                  const current = result.ratingChanges.new[key];
                  const change = getRatingChange(previous, current);

                  if (!change) return null;

                  const ChangeIcon = change.icon;

                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between p-2 rounded bg-secondary/20"
                    >
                      <span className="text-sm">{label}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">
                          {previous.toFixed(2)}
                        </span>
                        <ChangeIcon className={`h-4 w-4 ${change.color}`} />
                        <span
                          className={`text-sm font-semibold ${change.color}`}
                        >
                          {current.toFixed(2)}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {change.value > 0 ? "+" : ""}
                          {change.value.toFixed(2)}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Overall Average */}
            <div className="border border-primary/20 bg-primary/5 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Overall Average Rating</span>
                <div className="flex items-center gap-2">
                  {(() => {
                    const prevAvg =
                      Object.values(result.ratingChanges.previous).reduce(
                        (sum, val) => sum + val,
                        0,
                      ) / 6;
                    const newAvg =
                      Object.values(result.ratingChanges.new).reduce(
                        (sum, val) => sum + val,
                        0,
                      ) / 6;
                    const overallChange = getRatingChange(prevAvg, newAvg);
                    const OverallIcon = overallChange?.icon;

                    return (
                      <>
                        <span className="text-muted-foreground">
                          {prevAvg.toFixed(2)}
                        </span>
                        {OverallIcon && (
                          <>
                            <OverallIcon
                              className={`h-5 w-5 ${overallChange.color}`}
                            />
                            <span
                              className={`text-lg font-bold ${overallChange.color}`}
                            >
                              {newAvg.toFixed(2)}
                            </span>
                          </>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Close Button */}
            <div className="flex justify-end">
              <Button onClick={handleClose}>Close</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
