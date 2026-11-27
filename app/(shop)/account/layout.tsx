"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AccountSidebar } from "@/components/layout/account-sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/session";

/** Account pages: only for a logged-in (demo) customer. */
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, ready } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, pathname, router]);

  return (
    <div className="mx-auto flex w-full max-w-[1334px] flex-col gap-6 px-4 py-8 md:flex-row md:gap-8 md:px-12 md:py-12 xl:px-[117px]">
      <AccountSidebar />
      <div className="min-w-0 flex-1">
        {ready && user ? (
          children
        ) : (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-72 w-full rounded-lg" />
          </div>
        )}
      </div>
    </div>
  );
}
