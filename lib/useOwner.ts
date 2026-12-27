"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { currentOwner, signOut } from "@/lib/db";
import { forgetRestaurant } from "@/lib/actions";
import type { Restaurant } from "@/lib/types";

type State = { loading: boolean; email: string | null; restaurant: Restaurant | null; signedOut: boolean };

export function useOwner() {
  const router = useRouter();
  const [state, setState] = useState<State>({ loading: true, email: null, restaurant: null, signedOut: false });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    currentOwner()
      .then(({ user, restaurant }) => {
        if (!alive) return;
        if (!user) {
          router.replace("/admin/login/");
          setState({ loading: false, email: null, restaurant: null, signedOut: true });
          return;
        }
        setState({ loading: false, email: user.email ?? null, restaurant, signedOut: false });
      })
      .catch(() => alive && setState({ loading: false, email: null, restaurant: null, signedOut: true }));
    return () => {
      alive = false;
    };
  }, [router, reloadKey]);

  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  const logout = useCallback(async () => {
    await signOut();
    forgetRestaurant();
    router.replace("/admin/login/");
  }, [router]);

  return { ...state, refresh, logout };
}
