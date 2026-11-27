"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/auth-card";
import { OtpInput } from "@/components/auth/otp-input";
import { DEMO_OTP } from "@/lib/constants";

/** 4-digit code screen (design 297:6419). Demo: the code is always DEMO_OTP. */
export function VerifyForm() {
  const router = useRouter();
  const mode = useSearchParams().get("mode") === "reset" ? "reset" : "register";
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function handleChange(value: string) {
    setCode(value);
    setError("");
    if (value.length < DEMO_OTP.length) return;
    // Check automatically once every box is filled.
    if (value === DEMO_OTP) router.push(`/auth-success?mode=${mode}`);
    else {
      setError("Код буруу байна. Дахин оролдоно уу.");
      setCode("");
    }
  }

  return (
    <AuthCard>
      <div className="flex w-full max-w-[327px] flex-col items-center gap-6">
        <p className="text-muted-foreground text-center text-base leading-7">
          Имэйл хаяг руу илгээсэн 4 оронтой кодыг оруулна уу
        </p>
        <div className="flex flex-col items-center gap-6">
          <OtpInput value={code} onChange={handleChange} invalid={!!error} />
          {error && (
            <p role="alert" className="text-destructive -mt-3 text-sm">
              {error}
            </p>
          )}
          <div className="flex w-[221px] items-center justify-between">
            <button
              type="button"
              aria-label="Буцах"
              onClick={() => router.back()}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Код дахин илгээх"
              onClick={() => toast.success("Код дахин илгээлээ")}
              className="text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className="size-4" />
            </button>
          </div>
        </div>
        <p className="text-muted-foreground text-xs">
          Демо код: <span className="text-foreground">{DEMO_OTP}</span>
        </p>
      </div>
    </AuthCard>
  );
}
