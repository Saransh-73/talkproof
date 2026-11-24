import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Activity, Check, History, MessageCircle, Moon, Plus, Settings2, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigation = [
  { to: "/", label: "Workspace", icon: Activity },
  { to: "/history", label: "History", icon: History },
  { to: "/settings", label: "Settings", icon: Settings2 },
] as const;

export function TalkProofShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("talkproof.theme");
    setTheme(saved === "dark" ? "dark" : "light");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("talkproof.theme", theme);
  }, [theme]);

  const renderNavigation = (mobile = false) => (
    <nav className={cn("flex gap-1", mobile ? "justify-around" : "flex-col")} aria-label="Main navigation">
      {navigation.map((item) => {
        const Icon = item.icon;
        const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={active ? "page" : false}
            className={cn(
              "flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-semibold transition-colors",
              active
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
              mobile && "min-w-20 flex-col gap-1 px-2 py-1.5 text-xs",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <aside className="hidden w-60 shrink-0 border-r border-sidebar-border bg-sidebar px-4 py-5 md:flex md:flex-col">
        <Link to="/" className="mb-10 flex items-center gap-3 px-2" aria-label="TalkProof workspace">
          <span className="relative grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
            <MessageCircle className="size-5" aria-hidden="true" />
            <Check className="absolute -bottom-0.5 -right-1 size-3 rounded-full bg-success p-0.5 text-primary-foreground" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-semibold tracking-normal">TalkProof</span>
        </Link>
        {renderNavigation()}
        <div className="mt-auto border-t border-sidebar-border pt-4">
          <div className="flex items-center gap-2 px-3 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-warning" aria-hidden="true" />
            Live providers not connected
          </div>
          <p className="mt-2 px-3 text-xs leading-5 text-muted-foreground">Offline demonstrations are available.</p>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 backdrop-blur md:px-8">
          <div className="flex h-16 items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-2 md:hidden" aria-label="TalkProof workspace">
              <span className="relative grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
                <MessageCircle className="size-4" aria-hidden="true" />
                <Check className="absolute -bottom-0.5 -right-1 size-3 rounded-full bg-success p-0.5 text-primary-foreground" aria-hidden="true" />
              </span>
              <span className="font-display font-semibold">TalkProof</span>
            </Link>
            <div className="hidden text-xs font-semibold uppercase tracking-normal text-muted-foreground md:block">
              Evidence intelligence
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Button asChild size="sm" className="h-9">
                <Link to="/">
                  <Plus aria-hidden="true" />
                  New session
                </Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
              >
                {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-10">
          {children}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-3 py-2 backdrop-blur md:hidden">
        {renderNavigation(true)}
      </nav>
    </div>
  );
}