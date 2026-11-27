import Image from "next/image";
import { CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export const PAYMENT_METHODS = [
  { id: "qpay", label: "Qpay", logo: "/images/payment/qpay.png" },
  { id: "socialpay", label: "Social Pay", logo: "/images/payment/socialpay.png" },
] as const;

/** Payment tool tiles (design 297:6849); the chosen one gets a blue border + check. */
export function PaymentMethods({
  value,
  onChange,
}: {
  value: string | undefined;
  onChange: (id: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Төлбөрийн хэрэгсэл" className="grid grid-cols-2 gap-3">
      {PAYMENT_METHODS.map((method) => {
        const selected = value === method.id;
        return (
          <button
            key={method.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(method.id)}
            className={cn(
              "relative flex h-[100px] flex-col items-center justify-center gap-1 rounded-lg border bg-[#1f1f1f] transition-colors",
              selected ? "border-brand" : "border-input hover:border-muted-foreground",
            )}
          >
            <Image src={method.logo} alt="" width={40} height={40} className="rounded" />
            <span className="text-sm leading-5 font-medium">{method.label}</span>
            {selected && (
              <CircleCheck className="fill-brand text-background absolute -top-2 -right-2 size-5" />
            )}
          </button>
        );
      })}
    </div>
  );
}
