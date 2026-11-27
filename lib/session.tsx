"use client";

// Demo customer session stored in localStorage. There are no real accounts:
// the API has no auth (see README).
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEMO_EMAIL } from "@/lib/constants";

export type Customer = { name: string; email: string; phone: string };

type SessionState = {
  user: Customer | null;
  /** false until localStorage has been read (avoid redirect flicker). */
  ready: boolean;
  /** Registered (but maybe not logged-in) accounts on this browser. */
  accounts: Customer[];
  register: (customer: Customer) => void;
  login: (email: string) => Customer | null;
  logout: () => void;
  updateProfile: (patch: Partial<Customer>) => void;
};

const DEMO_USER: Customer = { name: "Д.Тэмүүлэн", email: DEMO_EMAIL, phone: "99112233" };
const USER_KEY = "tb.user";
const ACCOUNTS_KEY = "tb.accounts";

const SessionContext = createContext<SessionState | null>(null);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Customer | null>(null);
  const [accounts, setAccounts] = useState<Customer[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
    setUser(read<Customer | null>(USER_KEY, null));
    setAccounts(read<Customer[]>(ACCOUNTS_KEY, []));
    setReady(true);
  }, []);

  const saveUser = useCallback((next: Customer | null) => {
    setUser(next);
    if (next) localStorage.setItem(USER_KEY, JSON.stringify(next));
    else localStorage.removeItem(USER_KEY);
  }, []);

  const saveAccounts = useCallback((next: Customer[]) => {
    setAccounts(next);
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next));
  }, []);

  const register = useCallback(
    (customer: Customer) => {
      const others = accounts.filter((a) => a.email.toLowerCase() !== customer.email.toLowerCase());
      saveAccounts([...others, customer]);
      saveUser(customer);
    },
    [accounts, saveAccounts, saveUser],
  );

  const login = useCallback(
    (email: string) => {
      const lower = email.trim().toLowerCase();
      const found =
        accounts.find((a) => a.email.toLowerCase() === lower) ??
        (lower === DEMO_EMAIL ? DEMO_USER : null);
      if (found) saveUser(found);
      return found;
    },
    [accounts, saveUser],
  );

  const logout = useCallback(() => saveUser(null), [saveUser]);

  const updateProfile = useCallback(
    (patch: Partial<Customer>) => {
      if (!user) return;
      const next = { ...user, ...patch };
      saveUser(next);
      saveAccounts([...accounts.filter((a) => a.email !== user.email), next]);
    },
    [user, accounts, saveUser, saveAccounts],
  );

  const value = useMemo(
    () => ({ user, ready, accounts, register, login, logout, updateProfile }),
    [user, ready, accounts, register, login, logout, updateProfile],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside <SessionProvider>");
  return ctx;
}
