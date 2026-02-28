// AdminAgents_Final.tsx
// Complete AdminAgents with Feedback and Rating History

import { useState, useEffect } from "react";
import {
  Settings,
  Plus,
  Pencil,
  Trash2,
  Bot,
  User,
  TrendingUp,
  MessageSquare,
  History,
} from "lucide-react";
import { toast } from "sonner";
import { Agent, CRITERIA_LABELS, RatingCriteria } from "../lib/types";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Slider } from "../components/ui/slider";
import { Switch } from "../components/ui/switch";
import { Button } from "../components/ui/button";
import { agentAPI } from "../api/agents";
import { Layout } from "../components/layout/Layout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { cn } from "../lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../components/ui/alert-dialog";
import { RatingHistoryDialog } from "../components/feedback/RatingHistoryDialog";
import { AddFeedbackDialog } from "../components/feedback/AddFeedbackDialog";

const defaultRatings: RatingCriteria = {
  costCompetitiveness: 3.0,
  onTimeDelivery: 3.0,
  reliability: 3.0,
  transparency: 3.0,
  serviceQuality: 3.0,
  flexibilityCommunication: 3.0,
};

const initialFormData = {
  name: "",
  country: "",
  city: "",
  ratings: { ...defaultRatings },
  automationEnabled: false,
};

const ratingKeys = Object.keys(defaultRatings) as (keyof RatingCriteria)[];

const AgentForm = ({
  formData,
  setFormData,
  onSubmit,
  isEdit = false,
  isLoading = false,
}: {
  formData: typeof initialFormData;
  setFormData: React.Dispatch<React.SetStateAction<typeof initialFormData>>;
  onSubmit: () => void;
  isEdit?: boolean;
  isLoading?: boolean;
}) => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2 space-y-2">
        <Label>Agent Name</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Global Freight Solutions"
        />
      </div>
      <div className="space-y-2">
        <Label>Country</Label>
        <Input
          value={formData.country}
          onChange={(e) =>
            setFormData({ ...formData, country: e.target.value })
          }
        />
      </div>
      <div className="space-y-2">
        <Label>City</Label>
        <Input
          value={formData.city}
          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
        />
      </div>
    </div>

    <div className="space-y-4">
      <Label className="text-base">Performance Ratings (1-5)</Label>
      {ratingKeys.map((key) => (
        <div key={key} className="space-y-2">
          <div className="flex justify-between">
            <Label className="text-sm">{CRITERIA_LABELS[key]}</Label>
            <span className="text-sm font-semibold text-accent">
              {formData.ratings[key].toFixed(1)}
            </span>
          </div>
          <Slider
            value={[formData.ratings[key]]}
            min={1}
            max={5}
            step={0.1}
            onValueChange={([value]) =>
              setFormData({
                ...formData,
                ratings: { ...formData.ratings, [key]: value },
              })
            }
          />
        </div>
      ))}
    </div>

    <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
      <div className="flex items-center gap-2">
        <Bot className="h-5 w-5 text-accent" />
        <div>
          <p className="font-medium text-foreground">Automated Learning</p>
          <p className="text-xs text-muted-foreground">
            Auto-update ratings from shipment feedback
          </p>
        </div>
      </div>
      <Switch
        checked={formData.automationEnabled}
        onCheckedChange={(checked) =>
          setFormData({ ...formData, automationEnabled: checked })
        }
      />
    </div>

    <Button
      className="w-full"
      variant="default"
      onClick={onSubmit}
      disabled={!formData.name.trim() || isLoading}
    >
      {isLoading ? "Saving..." : isEdit ? "Update Agent" : "Add Agent"}
    </Button>
  </div>
);

export default function AdminAgents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [feedbackAgent, setFeedbackAgent] = useState<Agent | null>(null);
  const [historyAgent, setHistoryAgent] = useState<Agent | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState({
    totalAgents: 0,
    autoLearningAgents: 0,
    totalFeedbacks: 0,
    avgRating: 0,
  });

  useEffect(() => {
    loadAgents();
    loadStats();
  }, []);

  const loadAgents = async () => {
    try {
      const fetchedAgents = await agentAPI.getAllAgents();
      setAgents(fetchedAgents);
    } catch (error) {
      toast.error("Failed to load agents");
      console.error(error);
    }
  };

  const loadStats = async () => {
    try {
      const summary = await agentAPI.getStatsSummary();
      setStats({
        totalAgents: summary.totalAgents,
        autoLearningAgents: summary.autoLearningAgents,
        totalFeedbacks: summary.totalFeedbacks || 0,
        avgRating: summary.overallAverageRating,
      });
    } catch (error) {
      console.error("Failed to load stats:", error);
    }
  };

  const handleUpsertAgent = async () => {
    setIsLoading(true);

    try {
      if (editingAgent) {
        await agentAPI.updateAgent(editingAgent.id, formData);
        toast.success("Agent updated successfully");
        setEditingAgent(null);
      } else {
        await agentAPI.createAgent(formData);
        toast.success("Agent added successfully");
        setIsAddOpen(false);
      }

      await loadAgents();
      await loadStats();
      resetForm();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Operation failed";
      toast.error(message);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAgent = async (id: string) => {
    try {
      await agentAPI.deleteAgent(id);
      toast.success("Agent deleted");
      await loadAgents();
      await loadStats();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to delete agent";
      toast.error(message);
      console.error(error);
    }
  };

  const handleToggleAutomation = async (agent: Agent) => {
    try {
      await agentAPI.toggleAutomation(agent.id, !agent.automationEnabled);
      toast.success(
        !agent.automationEnabled ? "Automation enabled" : "Automation disabled",
      );
      await loadAgents();
      await loadStats();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to toggle automation";
      toast.error(message);
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData(initialFormData);
  };

  const openEditDialog = (agent: Agent) => {
    setFormData({
      name: agent.name,
      country: agent.country,
      city: agent.city,
      ratings: { ...agent.ratings },
      automationEnabled: agent.automationEnabled,
    });
    setEditingAgent(agent);
  };

  const handleFeedbackSuccess = () => {
    loadAgents();
    loadStats();
    toast.success("Agent ratings updated based on feedback");
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Agent Management
              </h1>
              <p className="text-muted-foreground">
                Manage agents with AI-powered auto-learning
              </p>
            </div>
          </div>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button variant="default" onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Agent
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Agent</DialogTitle>
              </DialogHeader>
              <AgentForm
                formData={formData}
                setFormData={setFormData}
                onSubmit={handleUpsertAgent}
                isLoading={isLoading}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {stats.totalAgents}
                </p>
                <p className="text-sm text-muted-foreground">Total Agents</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Bot className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {stats.autoLearningAgents}
                </p>
                <p className="text-sm text-muted-foreground">Auto-Learning</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {stats.totalFeedbacks}
                </p>
                <p className="text-sm text-muted-foreground">Feedbacks</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {stats.avgRating.toFixed(1)}
                </p>
                <p className="text-sm text-muted-foreground">Avg. Rating</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Agent List */}
        <Card className="border-border/50 shadow-card">
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {agents.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No agents found. Add your first agent to get started.
                </div>
              ) : (
                agents.map((agent) => {
                  const agentAvgRating =
                    (Object.values(agent.ratings) as number[]).reduce(
                      (s: number, r: number) => s + r,
                      0,
                    ) / Object.keys(agent.ratings).length;
                  return (
                    <div
                      key={agent.id}
                      className="p-4 hover:bg-secondary/30 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div
                            className={cn(
                              "h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm",
                              agentAvgRating >= 4
                                ? "bg-success/20 text-success"
                                : agentAvgRating >= 3
                                  ? "bg-warning/20 text-warning"
                                  : "bg-muted text-muted-foreground",
                            )}
                          >
                            {agentAvgRating.toFixed(1)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-foreground">
                                {agent.name}
                              </h3>
                              {agent.automationEnabled && (
                                <Badge
                                  variant="secondary"
                                  className="text-xs gap-1"
                                >
                                  <Bot className="h-3 w-3" />
                                  Auto
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {agent.city}, {agent.country}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {/* Rating History Button */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setHistoryAgent(agent)}
                            title="View rating history"
                          >
                            <History className="h-4 w-4" />
                          </Button>

                          {/* Add Feedback Button */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setFeedbackAgent(agent)}
                            title="Add shipment feedback"
                          >
                            <MessageSquare className="h-4 w-4" />
                          </Button>

                          <Switch
                            checked={agent.automationEnabled}
                            onCheckedChange={() =>
                              handleToggleAutomation(agent)
                            }
                          />
                          <Dialog
                            open={editingAgent?.id === agent.id}
                            onOpenChange={(open) =>
                              !open && setEditingAgent(null)
                            }
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(agent)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Edit Agent</DialogTitle>
                              </DialogHeader>
                              <AgentForm
                                formData={formData}
                                setFormData={setFormData}
                                onSubmit={handleUpsertAgent}
                                isEdit
                                isLoading={isLoading}
                              />
                            </DialogContent>
                          </Dialog>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete Agent?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently remove {agent.name} from
                                  the database. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteAgent(agent.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Feedback Dialog */}
      {feedbackAgent && (
        <AddFeedbackDialog
          agent={feedbackAgent}
          open={!!feedbackAgent}
          onOpenChange={(open) => !open && setFeedbackAgent(null)}
          onSuccess={handleFeedbackSuccess}
        />
      )}

      {/* Rating History Dialog */}
      {historyAgent && (
        <RatingHistoryDialog
          agent={historyAgent}
          open={!!historyAgent}
          onOpenChange={(open) => !open && setHistoryAgent(null)}
        />
      )}
    </Layout>
  );
}
