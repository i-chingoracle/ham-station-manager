import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { ChevronDown, Loader2, Radio, Signal, Trophy } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

function ScrollChevron() {
  const [visible, setVisible] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const container = document.getElementById("landing-scroll-container");
    if (!container) return;
    const handler = () => setVisible(container.scrollTop < 40);
    container.addEventListener("scroll", handler, { passive: true });
    return () => container.removeEventListener("scroll", handler);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
          style={{ color: "oklch(0.72 0.17 75 / 0.6)" }}
        >
          <ChevronDown className="w-6 h-6" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const FEATURES = [
  {
    icon: Signal,
    title: "Station Log",
    description:
      "Quick-entry QSO logging with full ADIF import/export. Every contact searchable, filterable, and permanently yours.",
  },
  {
    icon: Trophy,
    title: "Award Tracking",
    description:
      "DXCC and WAS gap analysis. Know exactly which entities you've worked, which you've confirmed, and what you still need.",
  },
  {
    icon: Radio,
    title: "Station Inventory",
    description:
      "Equipment and antenna systems in one place. Serial numbers, purchase dates, and maintenance records — no spreadsheets.",
  },
];

export function LandingPage() {
  const { login, isLoggingIn, isInitializing } = useInternetIdentity();
  const prefersReducedMotion = useReducedMotion();
  const dur = prefersReducedMotion ? 0 : 0.5;
  const loginDisabled = isLoggingIn || isInitializing;

  return (
    <div
      id="landing-scroll-container"
      style={{
        height: "100vh",
        overflowY: "scroll",
        scrollSnapType: "y mandatory",
        scrollBehavior: "smooth",
      }}
    >
      {/* ======================================================= */}
      {/* SECTION 1 — HERO */}
      {/* ======================================================= */}
      <section
        style={{
          height: "100vh",
          scrollSnapAlign: "start",
          scrollSnapStop: "always",
          overflow: "hidden",
          background: "oklch(0.13 0.015 255)",
          position: "relative",
          display: "flex",
        }}
      >
        {/* Subtle CSS grid overlay */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(oklch(0.72 0.17 75 / 0.022) 1px, transparent 1px),
              linear-gradient(90deg, oklch(0.72 0.17 75 / 0.022) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
            pointerEvents: "none",
          }}
        />

        {/* Left column — copy + CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: dur, delay: 0.1 }}
          className="relative z-10 flex flex-col justify-center"
          style={{
            flex: "0 0 52%",
            paddingLeft: "clamp(2rem, 5vw, 6rem)",
            paddingRight: "3rem",
          }}
        >
          {/* Eyebrow */}
          <span
            className="font-mono text-xs tracking-[0.3em] mb-6 uppercase"
            style={{ color: "oklch(0.72 0.17 75)" }}
          >
            Ham Station Manager
          </span>

          {/* Headline */}
          <h1
            className="text-foreground mb-6 leading-tight"
            style={{
              fontWeight: 700,
              fontSize: "clamp(1.75rem, 3vw, 2.9rem)",
              letterSpacing: "-0.02em",
            }}
          >
            Your log.
            <br />
            Your data.
            <br />
            <span style={{ color: "oklch(0.72 0.17 75)" }}>
              No subscriptions.
            </span>
          </h1>

          {/* Supporting paragraph */}
          <p
            className="mb-8 leading-relaxed"
            style={{
              color: "oklch(0.60 0.01 250)",
              fontSize: "0.9rem",
              maxWidth: "28rem",
              lineHeight: 1.65,
            }}
          >
            Built for operators who take their log seriously. Full QSO logging,
            DXCC award tracking, and equipment inventory — all in one place you
            own permanently.
          </p>

          {/* CTA */}
          <div className="flex flex-col gap-3" style={{ maxWidth: "18rem" }}>
            <Button
              data-ocid="landing.primary_button"
              onClick={() => login()}
              disabled={loginDisabled}
              className="w-full font-mono tracking-wide h-12 text-sm"
              style={{
                background: "oklch(0.72 0.17 75)",
                color: "oklch(0.10 0.01 255)",
                fontWeight: 600,
                border: "none",
              }}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                "Open Your Logbook"
              )}
            </Button>
            <p
              className="text-center font-mono text-xs"
              style={{ color: "oklch(0.40 0.01 250)" }}
            >
              No account setup. No recurring fees. Just your log.
            </p>
          </div>
        </motion.div>

        {/* Right column — illustration, bleeds to viewport right edge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: dur, delay: 0.25 }}
          style={{
            flex: "1 1 0",
            position: "relative",
            overflow: "hidden",
            minWidth: 0,
          }}
        >
          <img
            src="/assets/generated/ham-station-hero-desk.dim_700x1050.png"
            alt="Ham radio station desk at night"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center top",
              display: "block",
            }}
          />
        </motion.div>

        <ScrollChevron />
      </section>

      {/* ======================================================= */}
      {/* SECTION 2 — FEATURES */}
      {/* ======================================================= */}
      <section
        style={{
          height: "100vh",
          scrollSnapAlign: "start",
          scrollSnapStop: "always",
          overflow: "hidden",
          background: "oklch(0.165 0.018 255)",
          position: "relative",
        }}
      >
        {/* Dot-grid background — RF signal grid feel */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(oklch(0.65 0.2 145 / 0.06) 1.5px, transparent 1.5px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div
          className="relative z-10 flex flex-col items-center justify-center h-full"
          style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 2rem" }}
        >
          {/* Section label */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: dur }}
            className="text-center mb-10"
          >
            <span
              className="font-mono text-xs tracking-[0.3em] uppercase block mb-3"
              style={{ color: "oklch(0.50 0.01 250)" }}
            >
              WHAT IT DOES
            </span>
            <h2
              className="text-foreground"
              style={{
                fontWeight: 700,
                fontSize: "clamp(1.4rem, 2.5vw, 2rem)",
                letterSpacing: "-0.02em",
              }}
            >
              Everything an operator needs.
              <br />
              <span style={{ color: "oklch(0.72 0.17 75)" }}>
                Nothing they don&apos;t.
              </span>
            </h2>
          </motion.div>

          {/* Feature cards — responsive grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full mt-10">
            {FEATURES.map((feat, i) => (
              <FeatureCard
                key={feat.title}
                feat={feat}
                delay={prefersReducedMotion ? 0 : i * 0.1}
                dur={dur}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* SECTION 3 — FINAL CTA */}
      {/* ======================================================= */}
      <section
        style={{
          height: "100vh",
          scrollSnapAlign: "start",
          scrollSnapStop: "always",
          overflow: "hidden",
          background:
            "radial-gradient(ellipse 55% 50% at 50% 50%, oklch(0.72 0.17 75 / 0.07) 0%, transparent 65%), oklch(0.10 0.012 255)",
          position: "relative",
        }}
      >
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: dur }}
          className="relative z-10 flex flex-col items-center justify-center h-full text-center"
          style={{ maxWidth: "680px", margin: "0 auto", padding: "0 2rem" }}
        >
          {/* [ 73 ] */}
          <div
            className="font-mono font-bold tracking-[0.18em]"
            style={{
              fontSize: "clamp(2.5rem, 5vw, 3rem)",
              color: "oklch(0.72 0.17 75)",
              textShadow: "0 0 28px oklch(0.72 0.17 75 / 0.35)",
              marginBottom: "2rem",
            }}
          >
            [ 73 ]
          </div>

          {/* Headline */}
          <h2
            className="text-foreground mb-5"
            style={{
              fontWeight: 700,
              fontSize: "clamp(1.6rem, 3vw, 2.5rem)",
              letterSpacing: "-0.025em",
              lineHeight: 1.2,
            }}
          >
            Your station.{" "}
            <span style={{ color: "oklch(0.72 0.17 75)" }}>Your log.</span> Your
            legacy.
          </h2>

          {/* Supporting copy */}
          <p
            className="mb-8"
            style={{
              color: "oklch(0.52 0.01 250)",
              fontSize: "1rem",
              maxWidth: "480px",
              lineHeight: 1.65,
            }}
          >
            One place to own your entire operating career. No subscriptions. No
            lock-in. No excuses.
          </p>

          {/* CTA button */}
          <div className="flex flex-col items-center gap-3">
            <Button
              data-ocid="landing.cta.primary_button"
              onClick={() => login()}
              disabled={loginDisabled}
              className="font-mono tracking-wide h-12 px-10 text-sm"
              style={{
                background: "oklch(0.72 0.17 75)",
                color: "oklch(0.10 0.01 255)",
                fontWeight: 600,
                minWidth: "15rem",
                border: "none",
              }}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                "Open Your Logbook"
              )}
            </Button>
            <p
              className="font-mono text-xs"
              style={{ color: "oklch(0.36 0.01 250)" }}
            >
              Ham Station Manager runs on the Internet Computer. Your data,
              always.
            </p>
          </div>
        </motion.div>

        {/* Footer */}
        <div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-xs whitespace-nowrap"
          style={{ color: "oklch(0.35 0.01 250)" }}
        >
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "oklch(0.45 0.01 250)",
              textDecoration: "underline",
            }}
          >
            Built with ♥ using caffeine.ai
          </a>
        </div>
      </section>
    </div>
  );
}

// Extracted to avoid inline function recreations on re-render
type FeatureDef = {
  icon: React.FC<React.SVGProps<SVGSVGElement> & { strokeWidth?: number }>;
  title: string;
  description: string;
};

function FeatureCard({
  feat,
  delay,
  dur,
}: {
  feat: FeatureDef;
  delay: number;
  dur: number;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: dur, delay }}
      className="rounded-lg border p-6 flex flex-col gap-4"
      style={{
        background: "oklch(0.13 0.015 255)",
        borderColor: hovered
          ? "oklch(0.72 0.17 75 / 0.45)"
          : "oklch(0.28 0.02 255)",
        boxShadow: hovered ? "0 0 18px oklch(0.72 0.17 75 / 0.12)" : "none",
        transition: "box-shadow 0.2s ease, border-color 0.2s ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="w-10 h-10 rounded flex items-center justify-center"
        style={{
          background: "oklch(0.72 0.17 75 / 0.1)",
          border: "1px solid oklch(0.72 0.17 75 / 0.25)",
        }}
      >
        <feat.icon
          className="w-5 h-5"
          style={{ color: "oklch(0.72 0.17 75)" }}
          strokeWidth={1.5}
        />
      </div>
      <div>
        <h3
          className="text-foreground font-semibold mb-2"
          style={{ fontSize: "1.05rem", letterSpacing: "-0.01em" }}
        >
          {feat.title}
        </h3>
        <p
          className="leading-relaxed text-sm"
          style={{ color: "oklch(0.62 0.01 250)" }}
        >
          {feat.description}
        </p>
      </div>
    </motion.div>
  );
}
