// PreviousInquiries_Updated.tsx
// Updated to use backend API

import { useState, useEffect } from "react";
import {
  History,
  Trash2,
  Ship,
  Plane,
  Package,
  Calendar,
  MapPin,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { Inquiry } from "../lib/types";
import { inquiryAPI } from "../api/inquiries";
import { Layout } from "../components/layout/Layout";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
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

export default function PreviousInquiries() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInquiries();
  }, []);

  const loadInquiries = async () => {
    setIsLoading(true);
    try {
      const data = await inquiryAPI.getAllInquiries();
      setInquiries(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load inquiries";
      toast.error(message);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await inquiryAPI.deleteInquiry(id);
      await loadInquiries();
      toast.success("Inquiry deleted");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete inquiry";
      toast.error(message);
      console.error(error);
    }
  };

  const getModeIcon = (mode: string) => {
    if (mode === "Air" || mode === "Courier") return Plane;
    return Ship;
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto">
          <Card className="border-border/50">
            <CardContent className="py-16 flex flex-col items-center justify-center">
              <Loader2 className="h-12 w-12 animate-spin text-accent mb-4" />
              <p className="text-muted-foreground">Loading inquiries...</p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <History className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Previous Inquiries
            </h1>
            <p className="text-muted-foreground">
              Review and manage saved inquiries
            </p>
          </div>
        </div>

        {inquiries.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="py-16 text-center">
              <Package className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                No inquiries yet
              </h3>
              <p className="text-muted-foreground mb-6">
                Create your first inquiry to start shortlisting agents
              </p>
              <Link to="/new-inquiry">
                <Button variant="default">Create New Inquiry</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inquiry) => {
              const ModeIcon = getModeIcon(inquiry.shipmentDetails.mode);
              const shortlisted = inquiry.rankedAgents.filter(
                (a) => a.isShortlisted,
              );

              return (
                <Card
                  key={inquiry.id}
                  className="border-border/50 shadow-card hover:shadow-elevated transition-shadow"
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                          <ModeIcon className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-semibold text-foreground">
                              {inquiry.shipmentDetails.origin} →{" "}
                              {inquiry.shipmentDetails.destination}
                            </h3>
                            <Badge variant="secondary">
                              {inquiry.shipmentDetails.mode}
                            </Badge>
                            <Badge variant="outline">
                              {inquiry.shipmentDetails.incoterm}
                            </Badge>
                            <Badge
                              variant={
                                inquiry.status === "completed"
                                  ? "default"
                                  : inquiry.status === "draft"
                                    ? "secondary"
                                    : "outline"
                              }
                            >
                              {inquiry.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {format(
                                new Date(inquiry.createdAt),
                                "MMM d, yyyy",
                              )}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {inquiry.shipmentDetails.direction}
                            </span>
                          </div>
                          <div className="mt-3">
                            <p className="text-sm text-muted-foreground mb-2">
                              Shortlisted agents ({shortlisted.length}):
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {shortlisted.map((agent) => (
                                <Badge
                                  key={agent.id}
                                  className={cn(
                                    "text-xs",
                                    agent.rank === 1
                                      ? "bg-warning text-warning-foreground"
                                      : "bg-accent/20 text-accent",
                                  )}
                                >
                                  #{agent.rank}{" "}
                                  {agent.name.split(" ").slice(0, 2).join(" ")}{" "}
                                  ({agent.topsisScore.toFixed(2)})
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Inquiry?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently remove this inquiry. This
                              action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(inquiry.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
