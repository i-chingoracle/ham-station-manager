import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface Option {
  value: string;
  label: string;
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  hint?: string;
  className?: string;
  "data-ocid"?: string;
}

/** Labelled dropdown for contest category and power defaults. */
export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = "Not set",
  hint,
  className,
  "data-ocid": dataOcid,
}: SelectFieldProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <Label
        htmlFor={id}
        className="mb-1.5 block text-xs text-muted-foreground"
      >
        {label}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          id={id}
          data-ocid={dataOcid}
          className="h-9 w-full bg-muted/30 border-border focus-visible:ring-1 focus-visible:ring-primary/40"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hint ? (
        <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
