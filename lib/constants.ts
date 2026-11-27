import type { TicketStatus } from "@/lib/types";

export const STATUS_LABEL: Record<TicketStatus, string> = {
  PAID: "Төлөгдсөн",
  REFUND_REQUESTED: "Цуцлах хүсэлт илгээсэн",
  REFUNDED: "Шилжүүлсэн",
  REFUND_REJECTED: "Татгалзсан",
};

export const STATUSES = Object.keys(STATUS_LABEL) as TicketStatus[];

export const BANKS = [
  "Хаан банк",
  "Голомт банк",
  "Худалдаа хөгжлийн банк",
  "Төрийн банк",
  "Хас банк",
  "Капитрон банк",
];

export const DEMO_EMAIL = "demo@ticketbooking.mn";
export const DEMO_OTP = "1234";
