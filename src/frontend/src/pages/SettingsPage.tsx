import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { BackupRestore } from "@/components/settings/BackupRestore";
import { ProfileForm } from "@/components/settings/ProfileForm";
import { useOperatorProfile } from "@/hooks/useQueries";
import { Database, Settings, ShieldCheck, UserRound } from "lucide-react";

/**
 * Station settings: operator/station identity, contest defaults, and full
 * backup/restore. Profile edits never rewrite historical contest submissions.
 */
export function SettingsPage() {
  const { data: profile, isLoading } = useOperatorProfile();

  return (
    <div className="p-4 sm:p-6" data-ocid="settings.page">
      <PageHeader
        title="Settings"
        icon={Settings}
        subtitle="Operator profile, contest defaults, backup and restore."
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Panel
          label="Station profile"
          data-ocid="settings.profile.panel"
          action={
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              <UserRound className="h-3 w-3" /> Identity
            </span>
          }
        >
          {isLoading ? (
            <LoadingState rows={5} data-ocid="settings.profile.loading_state" />
          ) : profile ? (
            <ProfileForm profile={profile} />
          ) : (
            <EmptyState
              icon={UserRound}
              title="No profile yet"
              description="Set up your operator profile to start logging contacts."
              data-ocid="settings.profile.empty_state"
            />
          )}
        </Panel>

        <div className="space-y-6">
          <Panel
            label="Backup & restore"
            data-ocid="settings.backup.panel"
            action={
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <Database className="h-3 w-3" /> Full station
              </span>
            }
          >
            <BackupRestore />
          </Panel>

          <Panel inset className="p-4" data-ocid="settings.privacy.panel">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-accent/30 bg-accent/10">
                <ShieldCheck
                  className="h-4 w-4 text-signal"
                  strokeWidth={1.5}
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-foreground">
                  Private by default
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your profile, logs and backups are tied to your Internet
                  Identity. Nothing is shared publicly.
                </p>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
