import { ThemeClass } from "@/components/layout/theme-class";
import { AdminHeader } from "@/components/layout/admin-header";
import { AdminFooter } from "@/components/admin/admin-footer";

/** Admin panel: light theme, header with tabs, gray page background (297:7432). */
export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="bg-muted text-foreground flex min-h-screen min-w-[1024px] flex-col">
      <ThemeClass theme="light" />
      <AdminHeader />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 pt-9 pb-10 xl:px-0">
        {children}
      </main>
      <AdminFooter />
    </div>
  );
}
