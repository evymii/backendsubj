import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/components/auth/auth-card";

export const metadata: Metadata = { title: "Амжилттай | Ticket Booking" };

/** Success screen (design 297:6436), after registering or resetting the password. */
export default async function AuthSuccessPage({ searchParams }: PageProps<"/auth-success">) {
  const { mode } = await searchParams;
  const isReset = mode === "reset";

  return (
    <AuthCard className="py-16">
      <div className="flex flex-col items-center gap-4">
        <Image src="/images/auth/success-check.svg" alt="" width={100} height={100} priority />
        <p className="text-lg leading-8">
          {isReset ? "Нууц үг амжилттай сэргээлээ." : "Амжилттай үүсгэлээ."}
        </p>
      </div>
      <div className="flex w-full flex-col gap-2 sm:flex-row">
        <Button variant="outline" className="h-9 rounded-md sm:flex-1" asChild>
          <Link href="/">Нүүр хуудас</Link>
        </Button>
        <Button
          className="bg-brand text-brand-foreground hover:bg-brand/90 h-9 rounded-md sm:flex-1"
          asChild
        >
          <Link href={isReset ? "/login" : "/events"}>{isReset ? "Нэвтрэх" : "Үргэлжлүүлэх"}</Link>
        </Button>
      </div>
    </AuthCard>
  );
}
