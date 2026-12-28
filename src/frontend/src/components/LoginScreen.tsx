import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Loader2, Radio, Signal, Waves } from "lucide-react";
import { motion } from "motion/react";

export function LoginScreen() {
  const { login, isLoggingIn, isInitializing } = useInternetIdentity();
  const loginDisabled = isLoggingIn || isInitializing;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            linear-gradient(oklch(0.72 0.17 75) 1px, transparent 1px),
            linear-gradient(90deg, oklch(0.72 0.17 75) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Radial glow */}
      <div className="absolute inset-0 bg-radial-gradient pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 flex flex-col items-center gap-8 max-w-md w-full mx-4"
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-card border border-border flex items-center justify-center glow-amber">
              <Radio className="w-10 h-10 text-amber" strokeWidth={1.5} />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-green-ham animate-pulse" />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground tracking-tight">
              Ham Station
              <span className="text-amber"> Manager</span>
            </h1>
            <p className="text-muted-foreground text-sm mt-1 font-mono">
              Station Log & License Manager
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="w-full bg-card border border-border rounded-lg p-8 shadow-card">
          <div className="space-y-4 mb-8">
            <p className="text-foreground text-center leading-relaxed">
              Your station, organized. Your log, your awards, your QSL cards,
              your equipment — in one place you own permanently.
            </p>
            <div className="grid grid-cols-3 gap-3 mt-6">
              {[
                { icon: Signal, label: "Station Log" },
                { icon: Waves, label: "Award Tracking" },
                { icon: Radio, label: "Equipment" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-2 p-3 rounded bg-muted/30 border border-border"
                >
                  <Icon className="w-5 h-5 text-amber" strokeWidth={1.5} />
                  <span className="text-xs text-muted-foreground text-center">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Button
            data-ocid="login.primary_button"
            type="button"
            onClick={() => login()}
            disabled={loginDisabled}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-medium text-base h-11"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Connecting...
              </>
            ) : (
              "Sign In to Your Station"
            )}
          </Button>
          <p className="text-xs text-muted-foreground text-center mt-3">
            Secured with Internet Identity. No password required.
          </p>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          No subscription. No server. Your data is yours permanently.
        </p>
      </motion.div>
    </div>
  );
}
