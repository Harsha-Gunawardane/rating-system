// components/feedback/RatingHistoryDialog.tsx
// Shows the last 10 rating changes for an agent

import { useState, useEffect } from "react";
import {
  History,
  TrendingUp,
  TrendingDown,
  Minus,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Agent } from "../../lib/types";
import { feedbackAPI, RatingHistory } from "../../api/feedback";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Badge } from "../ui/badge";
import { ScrollArea } from "../ui/scroll-area";

interface RatingHistoryDialogProps {
  agent: Agent;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CRITERIA_LABELS: Record<string, string> = {
  costCompetitiveness: "Cost",
  onTimeDelivery: "On-Time",
  reliability: "Reliability",
  transparency: "Transparency",
  serviceQuality: "Service",
  flexibilityCommunication: "Flexibility",
};

export function RatingHistoryDialog({
  agent,
  open,
  onOpenChange,
}: RatingHistoryDialogProps) {
  const [history, setHistory] = useState<RatingHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open) {
      loadHistory();
    }
  }, [open, agent.id]);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const data = await feedbackAPI.getAgentRatingHistory(agent.id, 10);
      setHistory(data);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to load rating history";
      toast.error(message || "Failed to load rating history");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRatingChange = (previous: number, current: number) => {
    const diff = current - previous;
    if (Math.abs(diff) < 0.01)
      return { icon: Minus, color: "text-muted-foreground", text: "No change" };
    if (diff > 0)
      return {
        icon: TrendingUp,
        color: "text-success",
        text: `+${diff.toFixed(2)}`,
      };
    return {
      icon: TrendingDown,
      color: "text-destructive",
      text: diff.toFixed(2),
    };
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Rating History: {agent.name}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No rating history yet</p>
            <p className="text-sm mt-2">
              Ratings will be tracked as feedback is added
            </p>
          </div>
        ) : (
          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4">
              {history.map((record, index) => (
                <div
                  key={record.id}
                  className="border border-border rounded-lg p-4 hover:bg-secondary/30 transition-colors"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        Change #{history.length - index}
                      </Badge>
                      <Badge
                        variant={
                          record.changeReason === "feedback_added"
                            ? "default"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        {record.changeReason === "feedback_added"
                          ? "📝 Feedback Added"
                          : "✏️ Manual Update"}
                      </Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(record.changedAt)}
                    </span>
                  </div>

                  {/* Rating Changes Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(CRITERIA_LABELS).map(([key, label]) => {
                      const previous =
                        record.previousRatings[
                          key as keyof typeof record.previousRatings
                        ];
                      const current =
                        record.newRatings[
                          key as keyof typeof record.newRatings
                        ];
                      const change = getRatingChange(previous, current);
                      const ChangeIcon = change.icon;

                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between p-2 rounded bg-secondary/20"
                        >
                          <span className="text-sm font-medium">{label}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {previous.toFixed(1)}
                            </span>
                            <ChangeIcon className={`h-3 w-3 ${change.color}`} />
                            <span
                              className={`text-sm font-semibold ${change.color}`}
                            >
                              {current.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Overall Change Summary */}
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Overall Average
                      </span>
                      <div className="flex items-center gap-2">
                        {(() => {
                          const prevAvg =
                            Object.values(record.previousRatings).reduce(
                              (sum, val) => sum + val,
                              0,
                            ) / 6;
                          const newAvg =
                            Object.values(record.newRatings).reduce(
                              (sum, val) => sum + val,
                              0,
                            ) / 6;
                          const overallChange = getRatingChange(
                            prevAvg,
                            newAvg,
                          );
                          const OverallIcon = overallChange.icon;

                          return (
                            <>
                              <span className="text-muted-foreground">
                                {prevAvg.toFixed(2)}
                              </span>
                              <OverallIcon
                                className={`h-4 w-4 ${overallChange.color}`}
                              />
                              <span
                                className={`font-semibold ${overallChange.color}`}
                              >
                                {newAvg.toFixed(2)}
                              </span>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        {/* Summary Stats */}
        {history.length > 0 && (
          <div className="border-t border-border pt-4 mt-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {history.length}
                </p>
                <p className="text-xs text-muted-foreground">Total Changes</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-success">
                  {
                    history.filter((h) => h.changeReason === "feedback_added")
                      .length
                  }
                </p>
                <p className="text-xs text-muted-foreground">From Feedback</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-accent">
                  {
                    history.filter((h) => h.changeReason === "manual_update")
                      .length
                  }
                </p>
                <p className="text-xs text-muted-foreground">Manual Updates</p>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
