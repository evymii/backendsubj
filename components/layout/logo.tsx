import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2", className)}>
      <Image src="/images/logo.svg" alt="" width={20} height={20} priority />
      <span className="text-2xl leading-8 font-semibold tracking-[-0.6px] whitespace-nowrap">
        TICKET BOOKING
      </span>
    </Link>
  );
}
