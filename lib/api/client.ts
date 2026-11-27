import type { ApiErrorBody } from "@/lib/types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8100";

/** Error thrown for every non-2xx API response. */
export class ApiError extends Error {
  status: number;
  field?: string;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.status = status;
    this.field = body.field;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

/** Builds "?a=1&b=2", skipping empty values. */
export function toQuery(query?: Query) {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

export async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; query?: Query } = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}${toQuery(options.query)}`, {
      method: options.method ?? "GET",
      headers: options.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, {
      message: "Сервертэй холбогдож чадсангүй. API ажиллаж байгаа эсэхийг шалгана уу.",
    });
  }

  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, data ?? { message: "Серверийн алдаа" });
  }
  return data as T;
}

/** Mongolian message for any thrown value (for toasts). */
export function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Алдаа гарлаа";
}
