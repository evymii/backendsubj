import { ThemeClass } from "@/components/layout/theme-class";
import { AdminFooter } from "@/components/admin/admin-footer";

/** Light, centered layout for admin login and the password reset flow (297:7388 …). */
export default function AdminAuthLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <ThemeClass theme="light" />
      <main className="flex flex-1 justify-center px-4 pt-28">
        <div className="w-full max-w-[328px]">{children}</div>
      </main>
      <AdminFooter />
    </div>
  );
}
