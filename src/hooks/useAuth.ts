"use client";

import { authClient } from "@/lib/authClient";

export function useAuth() {
  const { data: session, isPending, error } =
    authClient.useSession();

  return {
    user: session?.user ?? null,
    session: session?.session ?? null,
    isAuthenticated: !!session,
    isLoading: isPending,
    error,
  };
}