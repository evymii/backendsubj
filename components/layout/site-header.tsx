import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

/** Shop header (design 297:7263): logo + link to the admin panel. */
export function SiteHeader() {
  return (
    <header className="border-border bg-background/95 sticky top-0 z-40 border-y backdrop-blur">
      <div className="mx-auto flex max-w-[1334px] items-center justify-between gap-4 px-4 py-4 md:px-12 md:py-6">
        <Logo className="h-12 py-2" />
        <Button variant="outline" className="h-9 font-light" asChild>
          <Link href="/admin/login">Админ</Link>
        </Button>
      </div>
    </header>
  );
}
