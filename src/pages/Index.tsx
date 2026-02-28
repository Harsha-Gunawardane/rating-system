import { Link } from "react-router-dom";
import {
  Globe,
  ArrowRight,
  History,
  BarChart3,
  Shield,
  Zap,
} from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";

const features = [
  {
    id: 1,
    icon: BarChart3,
    title: "Data-Driven Rankings",
    description:
      "TOPSIS algorithm ranks agents based on weighted criteria, removing guesswork from decisions.",
  },
  {
    id: 2,
    icon: Shield,
    title: "Consistent Evaluation",
    description:
      "Apply the same rigorous standards to every agent evaluation, every time.",
  },
  {
    id: 3,
    icon: Zap,
    title: "Quick Shortlisting",
    description:
      "Generate ranked shortlists in seconds, ready for negotiation and final selection.",
  },
];

export default function Index() {
  return (
    <Layout>
      <div className="flex flex-col items-center">
        {/* Hero Section */}
        <section className="w-full max-w-4xl text-center py-12 md:py-20 animate-fade-in">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 hero-gradient rounded-3xl blur-xl opacity-20 scale-110" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl hero-gradient shadow-elevated">
                <Globe className="h-12 w-12 text-primary-foreground" />
              </div>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
            Freight Agent Shortlisting
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Make data-driven decisions when selecting freight forwarding agents.
            Shortlist the most suitable agents for each shipment inquiry using
            multi-criteria ranking.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/new-inquiry">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                Create New Inquiry
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/inquiries">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto gap-2"
              >
                <History className="h-5 w-5" />
                View Previous Inquiries
              </Button>
            </Link>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full max-w-5xl py-12 md:py-16">
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.id}
                  className="border-border/50 shadow-card hover:shadow-elevated transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardContent className="p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent mb-4">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Info Section */}
        <section className="w-full max-w-3xl py-8 text-center">
          <Card className="border-border/50 bg-secondary/30">
            <CardContent className="p-8">
              <p className="text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Current Route:</strong>{" "}
                Shanghai, China → Colombo, Sri Lanka
                <br />
                <span className="text-sm">
                  Supporting Sea (LCL/FCL) and Air freight with all Incoterms
                  2020
                </span>
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </Layout>
  );
}
