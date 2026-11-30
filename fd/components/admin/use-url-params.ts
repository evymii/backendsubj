"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Read and write the admin table filters in the query string.
 * update({ q: "abc", page: null }) — null or "" removes the key.
 */
export function useUrlParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function hrefWith(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  }

  /** Changing a filter always goes back to page 1. */
  function update(patch: Record<string, string | null>) {
    router.push(hrefWith({ page: null, ...patch }), { scroll: false });
  }

  function clear() {
    router.push(pathname, { scroll: false });
  }

  return { params, hrefWith, update, clear };
}
