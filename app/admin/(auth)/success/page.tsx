import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Password reset finished (design 297:7374). */
export default function SuccessPage() {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div className="bg-muted flex size-[100px] items-center justify-center rounded-full">
        <Check className="size-12" strokeWidth={1.5} />
      </div>
      <p className="font-semibold">Амжилттай үүсгэлээ.</p>
      <Button asChild variant="outline" className="h-9 w-full">
        <Link href="/admin/login">Нэвтрэх хуудас руу буцах</Link>
      </Button>
    </div>
  );
}
