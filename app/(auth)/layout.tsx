import { Logo } from "@/components/layout/logo";
import { ThemeClass } from "@/components/layout/theme-class";

/** Customer login / register screens (design section 297:6388): dark, centered card. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark bg-background text-foreground relative flex min-h-screen flex-col overflow-hidden">
      <ThemeClass theme="dark" />
      {/* Soft brand-colored glow at the bottom of the screen */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-[60%] left-1/2 h-[800px] w-[1334px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,#00b7f4_0%,#076282_35%,#0d0d0f_70%)] opacity-15 blur-[100px]"
      />
      <header className="relative px-4 py-4 md:px-12 md:py-6">
        <Logo className="h-12 py-2" />
      </header>
      <main className="relative flex flex-1 items-center justify-center px-4 pb-24">
        {children}
      </main>
    </div>
  );
}
