import { Link, useLocation } from "react-router-dom";
import { Globe, Settings, History, Plus } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";

export function Header() {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Home", icon: Globe },
    { path: "/new-inquiry", label: "New Inquiry", icon: Plus },
    { path: "/inquiries", label: "Previous Inquiries", icon: History },
    { path: "/admin", label: "Agent Management", icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg hero-gradient">
            <Globe className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-semibold text-lg text-foreground">
            Freight Agent Shortlisting
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  size="sm"
                  className={cn(
                    "gap-2",
                    isActive && "bg-secondary font-medium",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="md:hidden">
          <Link to="/new-inquiry">
            <Button size="sm" variant="default">
              <Plus className="h-4 w-4" />
              New
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
