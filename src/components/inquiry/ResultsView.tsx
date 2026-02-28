// ResultsView_Updated.tsx
// Updated to use backend API for inquiry management

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Save,
  Plus,
  Trophy,
  CheckCircle,
  AlertTriangle,
  Info,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useInquiryStore } from "../../hooks/useInquiryStore";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import { Button } from "../ui/button";
import { inquiryAPI } from "../../api/inquiries";

export function ResultsView() {
  const navigate = useNavigate();
  const {
    shipmentDetails,
    criteriaWeights,
    rankedAgents,
    setRankedAgents,
    shortlistSize,
    setShortlistSize,
    setStep,
    resetInquiry,
  } = useInquiryStore();

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load rankings from backend on mount
  useEffect(() => {
    loadRankings();
  }, [criteriaWeights, shortlistSize]);

  const loadRankings = async () => {
    setIsLoading(true);
    try {
      // Preview rankings from backend
      const ranked = await inquiryAPI.previewRanking({
        shipmentDetails,
        criteriaWeights,
        shortlistSize,
      });
      setRankedAgents(ranked);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to load rankings";
      toast.error(errorMessage);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShortlistSizeChange = (value: string) => {
    const size = parseInt(value);
    if (size === 3 || size === 4 || size === 5) {
      setShortlistSize(size);
    }
  };

  const handleBack = () => {
    setStep(2);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await inquiryAPI.createInquiry({
        shipmentDetails,
        criteriaWeights,
        shortlistSize,
      });
      toast.success("Inquiry saved successfully!");

      // Optional: Navigate to previous inquiries
      // navigate('/previous-inquiries');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to save inquiry";
      toast.error(errorMessage);
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = () => {
    const shortlisted = rankedAgents.filter((a) => a.isShortlisted);
    const csvContent = [
      ["Rank", "Agent Name", "TOPSIS Score", "Top Criteria", "Strengths"].join(
        ",",
      ),
      ...shortlisted.map((a) =>
        [
          a.rank,
          `"${a.name}"`,
          a.topsisScore.toFixed(3),
          `"${a.topContributingCriteria.join("; ")}"`,
          `"${a.strengths.join("; ")}"`,
        ].join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shortlist-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Shortlist exported as CSV");
  };

  const handleNewInquiry = () => {
    resetInquiry();
    navigate("/new-inquiry");
  };

  const chartData = rankedAgents.slice(0, 6).map((agent) => ({
    name: agent.name.split(" ").slice(0, 2).join(" "),
    score: agent.topsisScore,
    shortlisted: agent.isShortlisted,
  }));

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto">
        <Card className="border-border/50 shadow-card">
          <CardContent className="py-16 flex flex-col items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-accent mb-4" />
            <p className="text-muted-foreground">Calculating rankings...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Agent Ranking Results
          </h2>
          <p className="text-muted-foreground">
            Ranked using TOPSIS multi-criteria analysis
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Shortlist size:</span>
          <Select
            value={shortlistSize.toString()}
            onValueChange={handleShortlistSizeChange}
          >
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">Top 3</SelectItem>
              <SelectItem value="4">Top 4</SelectItem>
              <SelectItem value="5">Top 5</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Chart */}
      <Card className="border-border/50 shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">
            Score Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ left: 20, right: 20 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                />
                <XAxis
                  type="number"
                  domain={[0, 1]}
                  tickFormatter={(v) => v.toFixed(2)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value: number) => [
                    value.toFixed(3),
                    "TOPSIS Score",
                  ]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.shortlisted
                          ? "hsl(var(--accent))"
                          : "hsl(var(--muted-foreground))"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Ranking Table */}
      <Card className="border-border/50 shadow-card">
        <CardHeader className="border-b border-border/50">
          <CardTitle>Ranked Agents</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {rankedAgents.map((agent) => (
              <div
                key={agent.id}
                className={cn(
                  "p-4 transition-colors",
                  agent.isShortlisted && "bg-accent/5",
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Rank Badge */}
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full font-bold shrink-0",
                      agent.rank === 1
                        ? "bg-warning text-warning-foreground"
                        : agent.isShortlisted
                          ? "bg-accent text-accent-foreground"
                          : "bg-muted text-muted-foreground",
                    )}
                  >
                    {agent.rank === 1 ? (
                      <Trophy className="h-5 w-5" />
                    ) : (
                      agent.rank
                    )}
                  </div>

                  {/* Agent Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground">
                        {agent.name}
                      </h3>
                      {agent.isShortlisted && (
                        <Badge
                          variant="default"
                          className="bg-accent text-accent-foreground"
                        >
                          Shortlisted
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {agent.city}, {agent.country}
                    </p>

                    {/* Expandable Details */}
                    <Accordion type="single" collapsible className="mt-2">
                      <AccordionItem value="details" className="border-none">
                        <AccordionTrigger className="py-2 text-sm text-accent hover:no-underline">
                          <Info className="h-4 w-4 mr-2" />
                          Why this agent?
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 pb-0">
                          <div className="space-y-3">
                            <div>
                              <p className="text-sm font-medium text-foreground mb-1">
                                Top Contributing Criteria:
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {agent.topContributingCriteria.map((c) => (
                                  <Badge
                                    key={c}
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    {c}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            {agent.strengths.length > 0 && (
                              <div>
                                <p className="text-sm font-medium text-foreground mb-1">
                                  Strengths:
                                </p>
                                <ul className="space-y-1">
                                  {agent.strengths.map((s) => (
                                    <li
                                      key={s}
                                      className="text-sm text-muted-foreground flex items-center gap-2"
                                    >
                                      <CheckCircle className="h-3 w-3 text-success" />
                                      {s}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {agent.riskNotes.length > 0 && (
                              <div>
                                <p className="text-sm font-medium text-foreground mb-1">
                                  Risk Notes:
                                </p>
                                <ul className="space-y-1">
                                  {agent.riskNotes.map((r) => (
                                    <li
                                      key={r}
                                      className="text-sm text-muted-foreground flex items-center gap-2"
                                    >
                                      <AlertTriangle className="h-3 w-3 text-warning" />
                                      {r}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>

                  {/* Score */}
                  <div className="text-right shrink-0">
                    <p className="text-2xl font-bold text-foreground tabular-nums">
                      {agent.topsisScore.toFixed(3)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      TOPSIS Score
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Adjust Weights
        </Button>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="secondary" onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Inquiry
              </>
            )}
          </Button>
          <Button variant="default" onClick={handleNewInquiry}>
            <Plus className="h-4 w-4 mr-2" />
            New Inquiry
          </Button>
        </div>
      </div>
    </div>
  );
}
