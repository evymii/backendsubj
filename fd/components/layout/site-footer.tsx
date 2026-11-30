import { Headphones, Mail, Phone } from "lucide-react";
import { Logo } from "@/components/layout/logo";

const contacts = [
  { icon: Mail, label: "Email:", value: "support@ticketinbooking.mn" },
  { icon: Phone, label: "Phone:", value: "+976 (11) 123-4567" },
  { icon: Headphones, label: "Customer Support:", value: "Available 24/7" },
];

/** Footer from the Home / List frames (297:6493). */
export function SiteFooter() {
  return (
    <footer className="bg-background border-t border-[#18181b] px-4 py-16 md:px-12 md:py-24">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col justify-between gap-10 lg:flex-row">
        <div className="flex flex-col justify-center gap-3">
          <Logo className="[&_span]:text-xl [&_span]:tracking-[-0.5px]" />
          <p className="text-sm leading-5 opacity-50">
            © 2024 Booking Mongolia. All Rights Reserved.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-sm leading-5 opacity-50">Contact Information</p>
          <div className="flex flex-col gap-6 sm:flex-row sm:gap-12">
            {contacts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <Icon className="size-4 shrink-0" />
                <div className="flex flex-col text-sm leading-5 font-light whitespace-nowrap">
                  <span className="opacity-50">{label}</span>
                  <span>{value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
