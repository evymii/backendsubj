import { FieldLabel } from "@/components/ui/field";

/** Field label with the red "*" used in the admin dialogs (design 297:7820). */
export function FormLabel({
  children,
  required,
  htmlFor,
}: {
  children: React.ReactNode;
  required?: boolean;
  htmlFor?: string;
}) {
  return (
    <FieldLabel htmlFor={htmlFor} className="gap-0 text-sm leading-[14px] font-medium">
      {children}
      {required && <span className="text-[#e11d48]">*</span>}
    </FieldLabel>
  );
}
