import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ThemeClass } from "@/components/layout/theme-class";

/** Customer site: dark theme, header + footer. */
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="dark bg-background text-foreground flex min-h-screen flex-col">
      <ThemeClass theme="dark" />
      <SiteHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </div>
  );
}
