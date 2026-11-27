import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<"input"> & {
  label: string;
  /** Validation message shown under the input. */
  error?: string;
  /** Visually hide the label (still read by screen readers). */
  hideLabel?: boolean;
};

/**
 * Label + input + error, styled like the design's form rows
 * (16px label, 36px input). Works with react-hook-form's `register()`.
 */
export function FormField({ label, error, hideLabel, id, className, ...props }: Props) {
  const inputId = id ?? props.name;
  return (
    <Field data-invalid={!!error} className="gap-1">
      <FieldLabel
        htmlFor={inputId}
        className={cn("text-base leading-7 font-normal", hideLabel && "sr-only")}
      >
        {label}
      </FieldLabel>
      <Input
        id={inputId}
        aria-invalid={!!error}
        className={cn("bg-background dark:bg-background h-9 rounded-md px-3 shadow-xs", className)}
        {...props}
      />
      <FieldError>{error}</FieldError>
    </Field>
  );
}
