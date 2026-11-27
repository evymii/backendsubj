import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { SessionProvider } from "@/lib/session";
import { BookingProvider } from "@/lib/booking";
import "./globals.css";

// The design uses "GIP" (commercial). Manrope is the closest free geometric
// sans with Cyrillic support.
const sans = Manrope({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Ticket Booking",
  description: "Улаанбаатарын тоглолт, арга хэмжээний тасалбар захиалга",
  icons: { icon: "/images/logo.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${sans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <SessionProvider>
          <BookingProvider>{children}</BookingProvider>
        </SessionProvider>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
