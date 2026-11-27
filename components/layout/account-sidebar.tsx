"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/account", label: "Хэрэглэгчийн мэдээлэл" },
  { href: "/account/orders", label: "Захиалгын түүх" },
  { href: "/account/password", label: "Нууц үг сэргээх" },
];

/** Left menu of the account pages (design 297:6875). Horizontal on phones. */
export function AccountSidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex shrink-0 gap-[3px] overflow-x-auto md:w-[251px] md:flex-col">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={pathname === link.href ? "page" : undefined}
          className={cn(
            "rounded-lg px-3 py-1 text-sm leading-7 font-light whitespace-nowrap transition-colors hover:bg-white/5",
            pathname === link.href && "bg-white/5",
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
