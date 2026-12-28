import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  Antenna,
  BookOpen,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Radio,
  Settings,
  Trophy,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { Page } from "../App";
import { useOperatorProfile } from "../hooks/useQueries";

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

interface NavItem {
  page: Page;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "OPERATE",
    items: [
      { page: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
      { page: "log", icon: Radio, label: "Logbook" },
      { page: "contest", icon: Zap, label: "Contest" },
    ],
  },
  {
    label: "AWARDS",
    items: [
      { page: "awards", icon: Trophy, label: "Awards" },
      { page: "qsl", icon: Mail, label: "QSL" },
    ],
  },
  {
    label: "STATION",
    items: [
      { page: "equipment", icon: Wrench, label: "Equipment" },
      { page: "antennas", icon: Antenna, label: "Antennas" },
    ],
  },
];

const FOOTER_ITEMS: NavItem[] = [
  { page: "migration", icon: BookOpen, label: "Migration Guide" },
  { page: "settings", icon: Settings, label: "Settings" },
];

function itemClass(active: boolean) {
  return cn(
    "flex items-center gap-2.5 w-full pl-2 pr-3 py-2 text-sm transition-colors duration-150 border-l-2",
    active
      ? "rounded-r-md bg-primary/15 text-amber border-amber"
      : "rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/30 border-transparent",
  );
}

function NavBody({
  currentPage,
  onNavigate,
  onClose,
}: SidebarProps & { onClose?: () => void }) {
  const { clear } = useInternetIdentity();
  const { data: profile } = useOperatorProfile();

  const go = (page: Page) => {
    onNavigate(page);
    onClose?.();
  };

  return (
    <>
      {/* Logo / call sign */}
      <div className="px-3 mb-5 flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0">
            <Antenna className="w-4 h-4 text-amber" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-mono font-bold text-foreground tracking-widest leading-none">
              HAMSHACK OS
            </p>
            <p
              className={cn(
                "text-[9px] font-mono tracking-wider leading-none mt-1 transition-opacity duration-200",
                profile?.operatorCallSign
                  ? "text-amber opacity-100"
                  : "opacity-0",
              )}
            >
              {profile?.operatorCallSign || "\u00A0"}
            </p>
          </div>
        </div>
        {onClose ? (
          <button
            type="button"
            data-ocid="nav.close_button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Nav groups */}
      <div className="flex flex-col flex-1 gap-0.5 overflow-y-auto px-2">
        {NAV_GROUPS.map(({ label, items }) => (
          <div key={label} className="mb-0.5">
            <p className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground/40 px-1 pt-3 pb-1.5">
              {label}
            </p>
            {items.map(({ page, icon: Icon, label: itemLabel }) => {
              const isActive = currentPage === page;
              return (
                <button
                  key={page}
                  type="button"
                  data-ocid={`nav.${page}.link`}
                  onClick={() => go(page)}
                  className={itemClass(isActive)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{itemLabel}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom actions */}
      <div className="mt-2 pt-2 border-t border-border px-2">
        {FOOTER_ITEMS.map(({ page, icon: Icon, label }) => {
          const isActive = currentPage === page;
          return (
            <button
              key={page}
              type="button"
              data-ocid={`nav.${page}.link`}
              onClick={() => go(page)}
              className={itemClass(isActive)}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{label}</span>
            </button>
          );
        })}
        <button
          type="button"
          data-ocid="nav.logout.button"
          onClick={clear}
          className="flex items-center gap-2.5 w-full pl-2 pr-3 py-2 rounded-md text-sm transition-colors duration-150 border-l-2 border-transparent text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/40"
        >
          <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );
}

export function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Lock body scroll while the mobile drawer is open.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Desktop rail */}
      <nav
        className="hidden md:flex w-44 flex-col py-4 border-r border-sidebar-border bg-sidebar shrink-0"
        aria-label="Main navigation"
      >
        <NavBody currentPage={currentPage} onNavigate={onNavigate} />
      </nav>

      {/* Mobile top bar */}
      <div className="md:hidden fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-sidebar-border bg-sidebar px-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-primary/10 border border-primary/30 flex items-center justify-center">
            <Antenna className="w-3.5 h-3.5 text-amber" strokeWidth={1.5} />
          </div>
          <span className="font-mono text-[11px] font-bold tracking-widest text-foreground">
            HAMSHACK OS
          </span>
        </div>
        <button
          type="button"
          data-ocid="nav.open_button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          className="rounded-md p-2 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="md:hidden fixed inset-0 z-40">
          <button
            type="button"
            aria-label="Close navigation"
            data-ocid="nav.backdrop"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-background/70 backdrop-blur-sm"
          />
          <nav
            className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-sidebar-border bg-sidebar py-4 shadow-elevated animate-fade-in"
            aria-label="Main navigation"
          >
            <NavBody
              currentPage={currentPage}
              onNavigate={onNavigate}
              onClose={() => setMobileOpen(false)}
            />
          </nav>
        </div>
      ) : null}
    </>
  );
}
