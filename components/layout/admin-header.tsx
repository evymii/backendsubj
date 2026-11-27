"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { adminLogout } from "@/lib/api/admin-session";
import { Logo } from "@/components/layout/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin/events", label: "Тасалбар" },
  { href: "/admin/refunds", label: "Цуцлах хүсэлт" },
  { href: "/admin/venues", label: "Байршил" },
  { href: "/admin/organizers", label: "Уран бүтээлч" },
];

/** Admin header (design 297:9391): logo + avatar menu, then underline tabs. */
export function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await adminLogout();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <header className="bg-background border-b px-6 pt-4">
      <div className="flex items-center justify-between pl-2">
        <Logo href="/admin/events" className="gap-1" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Админ цэс" className="rounded-full">
              <Image
                src="/images/admin/avatar.png"
                alt=""
                width={36}
                height={36}
                className="size-9 rounded-full"
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
              Админ
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={logout}>
              <LogOut className="size-4" /> Гарах
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <nav className="mt-3 flex" aria-label="Админ цэс">
        {TABS.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "border-b pb-1.5 text-sm font-medium",
                active ? "border-foreground" : "border-transparent",
              )}
            >
              <span className="hover:bg-muted block rounded-md px-3 py-2">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
