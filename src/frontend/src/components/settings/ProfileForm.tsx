import type { OperatorProfile } from "@/backend";
import { Field, FieldGroup } from "@/components/settings/Field";
import { SelectField } from "@/components/settings/SelectField";
import { Button } from "@/components/ui/button";
import { useSaveOperatorProfile } from "@/hooks/useQueries";
import { Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const CATEGORY_OPTIONS = [
  { value: "SINGLE-OP", label: "Single Operator" },
  { value: "SINGLE-OP-ASSISTED", label: "Single Operator, Assisted" },
  { value: "MULTI-OP", label: "Multi Operator" },
  { value: "MULTI-OP-SINGLE-TX", label: "Multi Operator, Single Transmitter" },
  { value: "CHECKLOG", label: "Check Log" },
];

const POWER_OPTIONS = [
  { value: "QRP", label: "QRP (≤ 5 W)" },
  { value: "LOW", label: "Low Power (≤ 100 W)" },
  { value: "HIGH", label: "High Power (> 100 W)" },
];

interface ProfileFormProps {
  profile: OperatorProfile;
}

/**
 * Operator and station identity plus contest defaults. Saves the whole profile
 * in one write; contest sessions keep their own overrides so edits here never
 * rewrite historical submissions.
 */
export function ProfileForm({ profile }: ProfileFormProps) {
  const saveProfile = useSaveOperatorProfile();
  const [draft, setDraft] = useState<OperatorProfile>(profile);
  const [error, setError] = useState("");

  const set = <K extends keyof OperatorProfile>(
    key: K,
    value: OperatorProfile[K],
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (error) setError("");
  };

  const handleSave = () => {
    if (!draft.operatorCallSign.trim()) {
      setError("Operator call sign is required.");
      return;
    }
    if (!draft.stationCallSign.trim()) {
      setError("Station call sign is required.");
      return;
    }
    setError("");
    saveProfile.mutate(
      {
        ...draft,
        operatorCallSign: draft.operatorCallSign.trim().toUpperCase(),
        stationCallSign: draft.stationCallSign.trim().toUpperCase(),
        gridSquare: draft.gridSquare.trim().toUpperCase(),
        name: draft.name.trim(),
        location: draft.location.trim(),
        club: draft.club.trim(),
        mailingAddress: draft.mailingAddress.trim(),
      },
      {
        onSuccess: () => toast.success("Station profile saved."),
        onError: () => setError("Could not save the profile. Please retry."),
      },
    );
  };

  return (
    <form
      className="space-y-6 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        handleSave();
      }}
    >
      <FieldGroup
        title="Operator & station"
        description="Call signs and identity used on every log entry and export."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            id="operator-callsign"
            data-ocid="settings.operator_callsign.input"
            label="Operator call sign"
            value={draft.operatorCallSign}
            onChange={(v) => set("operatorCallSign", v)}
            placeholder="W1AW"
            mono
            uppercase
            autoComplete="off"
          />
          <Field
            id="station-callsign"
            data-ocid="settings.station_callsign.input"
            label="Station call sign"
            value={draft.stationCallSign}
            onChange={(v) => set("stationCallSign", v)}
            placeholder="W1AW"
            mono
            uppercase
            autoComplete="off"
          />
          <Field
            id="operator-name"
            data-ocid="settings.name.input"
            label="Name"
            value={draft.name}
            onChange={(v) => set("name", v)}
            placeholder="Operator name"
            autoComplete="name"
          />
          <Field
            id="station-location"
            data-ocid="settings.location.input"
            label="Location"
            value={draft.location}
            onChange={(v) => set("location", v)}
            placeholder="City, State"
            autoComplete="address-level2"
          />
          <Field
            id="station-grid"
            data-ocid="settings.grid.input"
            label="Grid square"
            value={draft.gridSquare}
            onChange={(v) => set("gridSquare", v)}
            placeholder="FN31pr"
            mono
            uppercase
            hint="Maidenhead locator, e.g. FN31pr"
          />
          <Field
            id="station-club"
            data-ocid="settings.club.input"
            label="Club"
            value={draft.club}
            onChange={(v) => set("club", v)}
            placeholder="Affiliated club"
          />
        </div>
        <Field
          id="station-mailing"
          data-ocid="settings.mailing_address.input"
          label="Mailing address"
          value={draft.mailingAddress}
          onChange={(v) => set("mailingAddress", v)}
          placeholder="Street, City, State ZIP"
          autoComplete="street-address"
          hint="Used on QSL cards and contest submission headers."
        />
      </FieldGroup>

      <div className="dial-divider pt-6">
        <FieldGroup
          title="Contest defaults"
          description="Applied to new contest sessions. Existing sessions keep their own overrides."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              id="contest-category"
              data-ocid="settings.contest_category.select"
              label="Default category"
              value={draft.contestCategory}
              onChange={(v) => set("contestCategory", v)}
              options={CATEGORY_OPTIONS}
            />
            <SelectField
              id="contest-power"
              data-ocid="settings.contest_power.select"
              label="Default power"
              value={draft.contestPower}
              onChange={(v) => set("contestPower", v)}
              options={POWER_OPTIONS}
            />
          </div>
        </FieldGroup>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p
          className="min-h-[1rem] text-xs text-destructive"
          data-ocid="settings.profile.error_state"
          aria-live="polite"
        >
          {error}
        </p>
        <Button
          type="submit"
          data-ocid="settings.profile.save_button"
          disabled={saveProfile.isPending}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {saveProfile.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Saving…
            </>
          ) : (
            <>
              <Check className="h-4 w-4" /> Save profile
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
