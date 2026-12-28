import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const inputClass =
  "bg-muted/30 border-border focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-colors duration-150";

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  mono?: boolean;
  uppercase?: boolean;
  autoComplete?: string;
  className?: string;
  "data-ocid"?: string;
}

/** Labelled text input used across the settings form. */
export function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
  mono = false,
  uppercase = false,
  autoComplete = "off",
  className,
  "data-ocid": dataOcid,
}: FieldProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <Label
        htmlFor={id}
        className="mb-1.5 block text-xs text-muted-foreground"
      >
        {label}
      </Label>
      <Input
        id={id}
        data-ocid={dataOcid}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={cn(
          "h-9",
          inputClass,
          mono && "font-mono tracking-wide",
          uppercase && "uppercase",
        )}
      />
      {hint ? (
        <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

interface FieldGroupProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

/** A titled cluster of fields inside a settings panel. */
export function FieldGroup({
  title,
  description,
  children,
  className,
}: FieldGroupProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <div>
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {title}
        </p>
        {description ? (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}
