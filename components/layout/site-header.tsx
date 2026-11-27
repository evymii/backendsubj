"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShoppingCart, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/layout/logo";
import { SiteSearch } from "@/components/layout/site-search";
import { useSession } from "@/lib/session";
import { useBooking } from "@/lib/booking";

/** Shop header (design 297:7263). */
export function SiteHeader() {
  const { user, ready, logout } = useSession();
  const { draft } = useBooking();
  const router = useRouter();
  const cartHref = draft && !draft.ticket ? "/checkout" : "/events";

  return (
    <header className="border-border bg-background/95 sticky top-0 z-40 border-y backdrop-blur">
      <div className="relative mx-auto flex max-w-[1334px] flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-12 md:py-6">
        <Logo className="h-12 py-2" />

        <Suspense fallback={<div className="h-9 w-full md:w-[360px]" />}>
          <SiteSearch className="order-last w-full lg:absolute lg:top-1/2 lg:left-1/2 lg:order-none lg:w-[360px] lg:-translate-x-1/2 lg:-translate-y-1/2" />
        </Suspense>

        <div className="flex items-center gap-4 sm:w-[350px] sm:justify-end">
          <Button variant="ghost" size="icon" className="size-9" asChild>
            <Link href={cartHref} aria-label="Сагс">
              <ShoppingCart className="size-4" />
            </Link>
          </Button>

          {ready && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-9 gap-2 px-3 font-light">
                  <User className="size-4" />
                  <span className="max-w-40 truncate">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-muted-foreground truncate font-normal">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/account">Хэрэглэгчийн мэдээлэл</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/account/orders">Захиалгын түүх</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    logout();
                    router.push("/");
                  }}
                >
                  <LogOut className="size-4" /> Гарах
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="outline" className="h-9 flex-1 font-light sm:flex-1" asChild>
                <Link href="/register">Бүртгүүлэх</Link>
              </Button>
              <Button
                className="bg-brand text-brand-foreground hover:bg-brand/90 h-9 flex-1"
                asChild
              >
                <Link href="/login">Нэвтрэх</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
