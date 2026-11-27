"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/** Bordered card used by every auth screen (design "Frame 4"). */
export function AuthCard({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        "border-border bg-background flex w-full max-w-[446px] flex-col items-center gap-6 rounded-2xl border px-6 py-8 sm:px-12",
        className,
      )}
    >
      {title && (
        <h1 className="py-2 text-2xl leading-8 font-semibold tracking-[-0.6px]">{title}</h1>
      )}
      {children}
    </motion.div>
  );
}
