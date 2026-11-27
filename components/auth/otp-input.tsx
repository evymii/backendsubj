"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  invalid?: boolean;
};

/** One-digit boxes for the verification code (design "pineCode"). */
export function OtpInput({ value, onChange, length = 4, invalid }: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  function focus(index: number) {
    refs.current[Math.max(0, Math.min(index, length - 1))]?.focus();
  }

  function setDigit(index: number, digit: string) {
    const next = [...digits];
    next[index] = digit;
    onChange(next.join(""));
  }

  function handleChange(index: number, text: string) {
    const digit = text.replace(/\D/g, "").slice(-1);
    if (!digit) return;
    setDigit(index, digit);
    focus(index + 1);
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      e.preventDefault();
      // Clear this box, or go back and clear the previous one if already empty.
      if (digits[index]) setDigit(index, "");
      else if (index > 0) {
        setDigit(index - 1, "");
        focus(index - 1);
      }
    } else if (e.key === "ArrowLeft") focus(index - 1);
    else if (e.key === "ArrowRight") focus(index + 1);
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    focus(pasted.length);
  }

  return (
    <div className="flex" role="group" aria-label="Баталгаажуулах код">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          autoFocus={i === 0}
          aria-label={`${i + 1}-р орон`}
          aria-invalid={invalid}
          className={cn(
            "border-border bg-background relative -mr-px size-14 border text-center text-lg outline-none last:mr-0",
            "first:rounded-l-lg last:rounded-r-lg",
            "focus:z-10 focus:border-2 focus:border-white focus:bg-[#1f2126]",
            invalid && "border-destructive",
          )}
        />
      ))}
    </div>
  );
}
