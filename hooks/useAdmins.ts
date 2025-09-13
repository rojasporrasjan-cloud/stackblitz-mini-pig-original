// hooks/useAdmins.ts
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';

import { auth } from '@/lib/firebase/firebase';
import { isAdmin, subscribeAdmins, AdminDoc } from '@/lib/admin';

export function useAuthState() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return { user, loading };
}

export function useAdminGate() {
  const { user, loading } = useAuthState();
  const [allowed, setAllowed] = useState<boolean>(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function run() {
      if (loading) return;
      if (!user) {
        if (mounted) {
          setAllowed(false);
          setChecking(false);
        }
        return;
      }

      try {
        const ok = await isAdmin(user.uid);
        if (mounted) {
          setAllowed(ok);
          setChecking(false);
        }
      } catch {
        if (mounted) {
          setAllowed(false);
          setChecking(false);
        }
      }
    }

    run();
    return () => {
      mounted = false;
    };
  }, [user, loading]);

  return { user, loading: loading || checking, allowed };
}

export function useAdminsList(enabled: boolean) {
  const [items, setItems] = useState<(AdminDoc & { uid: string })[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const unsub = subscribeAdmins((list) => {
      setItems(list);
      setReady(true);
    });
    return () => unsub?.();
  }, [enabled]);

  return { items, ready };
}
