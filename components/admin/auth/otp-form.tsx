"use client";

import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { DEMO_OTP } from "@/lib/constants";
import { cn } from "@/lib/utils";

const LENGTH = 4;

/** Four one-digit boxes joined into one group (design 297:7354). Demo code: DEMO_OTP. */
export function OtpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const [invalid, setInvalid] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  function check(code: string) {
    if (code === DEMO_OTP) {
      router.push("/admin/new-password");
    } else {
      setInvalid(true);
      toast.error("Код буруу байна");
    }
  }

  function change(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    setInvalid(false);
    if (digit && index < LENGTH - 1) inputs.current[index + 1]?.focus();
    if (next.every((d) => d !== "")) check(next.join(""));
  }

  function keyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    // Backspace on an empty box jumps back to the previous one.
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-center text-sm leading-7">
        Имэйл хаяг руу илгээсэн 4 оронтой
        <br />
        кодыг оруулна уу
      </p>
      {params.get("email") && (
        <p className="text-muted-foreground -mt-4 text-xs">{params.get("email")}</p>
      )}
      <div className="flex">
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              inputs.current[i] = el;
            }}
            value={digit}
            onChange={(e) => change(i, e.target.value)}
            onKeyDown={(e) => keyDown(i, e)}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus={i === 0}
            aria-label={`Кодын ${i + 1}-р орон`}
            className={cn(
              "border-input relative -ml-px size-14 border text-center text-xl outline-none first:ml-0 first:rounded-l-md last:rounded-r-md",
              "focus:border-foreground focus:z-10 focus:rounded-md focus:border-2",
              invalid && "border-destructive",
            )}
          />
        ))}
      </div>
      <div className="flex w-[224px] items-center justify-between">
        <button type="button" aria-label="Буцах" onClick={() => router.back()}>
          <ArrowLeft className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Код дахин илгээх"
          onClick={() => {
            setDigits(Array(LENGTH).fill(""));
            inputs.current[0]?.focus();
            toast.success(`Демо: код дахин илгээлээ (${DEMO_OTP})`);
          }}
        >
          <RefreshCw className="size-4" />
        </button>
      </div>
    </div>
  );
}
