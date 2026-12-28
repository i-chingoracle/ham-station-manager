import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toaster } from "@/components/ui/sonner";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Loader2, Radio } from "lucide-react";
import { useState } from "react";
import { LandingPage } from "./components/LandingPage";
import { Sidebar } from "./components/Sidebar";
import { useOperatorProfile, useSaveOperatorProfile } from "./hooks/useQueries";
import { AntennaSystemsPage } from "./pages/AntennaSystemsPage";
import { AwardTrackingPage } from "./pages/AwardTrackingPage";
import { ContestLogPage } from "./pages/ContestLogPage";
import { DashboardPage } from "./pages/DashboardPage";
import { EquipmentPage } from "./pages/EquipmentPage";
import { MigrationGuidePage } from "./pages/MigrationGuidePage";
import { QSLManagerPage } from "./pages/QSLManagerPage";
import { SettingsPage } from "./pages/SettingsPage";
import { StationLogPage } from "./pages/StationLogPage";

export type Page =
  | "dashboard"
  | "log"
  | "awards"
  | "qsl"
  | "equipment"
  | "contest"
  | "antennas"
  | "settings"
  | "migration";

const inputClass =
  "bg-muted/30 border-border focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-colors duration-150";

/** Inline first-run profile setup — no modal, no dialog. */
function ProfileSetup() {
  const saveProfile = useSaveOperatorProfile();
  const [callSign, setCallSign] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [gridSquare, setGridSquare] = useState("");
  const [error, setError] = useState("");

  const handleStart = () => {
    if (!callSign.trim()) {
      setError("Call sign is required to continue.");
      return;
    }
    setError("");
    saveProfile.mutate(
      {
        operatorCallSign: callSign.trim().toUpperCase(),
        stationCallSign: callSign.trim().toUpperCase(),
        name: name.trim(),
        location: location.trim(),
        gridSquare: gridSquare.trim().toUpperCase(),
        club: "",
        mailingAddress: "",
        contestCategory: "",
        contestPower: "",
      },
      { onError: () => setError("Failed to save profile. Please try again.") },
    );
  };

  return (
    <div className="flex items-center justify-center h-screen bg-background">
      <div className="w-full max-w-md px-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0">
            <Radio className="w-5 h-5 text-amber" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground font-display">
              Set Up Your Station
            </h1>
            <p className="text-xs text-muted-foreground">
              Configure your operator profile to get started
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
              Call Sign
              <span className="text-destructive text-[10px]">*</span>
            </Label>
            <Input
              data-ocid="setup.callsign.input"
              value={callSign}
              onChange={(e) => {
                setCallSign(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && handleStart()}
              placeholder="W1AW"
              className={`font-mono text-base uppercase tracking-widest h-10 ${inputClass}`}
              autoFocus
              autoComplete="off"
              autoCapitalize="characters"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                Name
              </Label>
              <Input
                data-ocid="setup.name.input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={`h-10 ${inputClass}`}
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                Location
              </Label>
              <Input
                data-ocid="setup.location.input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, State"
                className={`h-10 ${inputClass}`}
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">
              Grid Square
            </Label>
            <Input
              data-ocid="setup.grid.input"
              value={gridSquare}
              onChange={(e) => setGridSquare(e.target.value)}
              placeholder="FN31pr"
              className={`h-10 font-mono uppercase ${inputClass}`}
            />
          </div>

          <div
            className="h-4 transition-opacity duration-200 ease"
            style={{ opacity: error ? 1 : 0 }}
          >
            <p className="text-xs text-destructive">{error || "\u00A0"}</p>
          </div>

          <Button
            data-ocid="setup.start.button"
            type="button"
            onClick={handleStart}
            disabled={saveProfile.isPending}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-10 gap-2 transition-colors duration-150"
          >
            {saveProfile.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Setting up…
              </>
            ) : (
              "Open Your Logbook"
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            You can update all settings later in the Settings page.
          </p>
        </div>
      </div>
    </div>
  );
}

function LoadingScreen({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center h-screen bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground text-sm font-mono">{label}</p>
      </div>
    </div>
  );
}

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const { data: profile, isLoading: profileLoading } = useOperatorProfile();

  if (profileLoading) {
    return <LoadingScreen label="Loading station…" />;
  }

  if (!profile || profile.operatorCallSign === "") {
    return <ProfileSetup />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardPage onNavigate={setCurrentPage} />;
      case "log":
        return <StationLogPage />;
      case "awards":
        return <AwardTrackingPage />;
      case "qsl":
        return <QSLManagerPage />;
      case "equipment":
        return <EquipmentPage />;
      case "contest":
        return <ContestLogPage />;
      case "antennas":
        return <AntennaSystemsPage />;
      case "settings":
        return <SettingsPage />;
      case "migration":
        return <MigrationGuidePage />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1 overflow-y-auto pt-14 md:pt-0">
        {renderPage()}
      </main>
    </div>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return <LoadingScreen label="Initializing…" />;
  }

  return (
    <>
      {identity ? <AppContent /> : <LandingPage />}
      <Toaster theme="dark" position="bottom-right" />
    </>
  );
}
