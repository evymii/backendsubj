import Link from "next/link";

export default function NotFound() {
  return (
    <div className="dark bg-background text-foreground flex min-h-screen flex-col items-center justify-center gap-4">
      <p className="text-6xl font-bold">404</p>
      <p className="text-muted-foreground">Хуудас олдсонгүй</p>
      <Link
        href="/"
        className="bg-brand text-brand-foreground rounded-md px-4 py-2 text-sm font-medium"
      >
        Нүүр хуудас
      </Link>
    </div>
  );
}
