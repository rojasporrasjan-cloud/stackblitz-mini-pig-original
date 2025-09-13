// app/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) {
        // Sin sesión -> vuelve al login
        router.replace("/login");
      }
      setUser(u);
      setChecking(false);
    });
    return () => unsub();
  }, [router]);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await signOut(auth);
      router.replace("/login");
    } finally {
      setSigningOut(false);
    }
  };

  if (checking || !user) {
    return <div style={{ padding: 24 }}>Cargando tu sesión…</div>;
  }

  return (
    <main style={{ maxWidth: 720, margin: "40px auto", padding: 24 }}>
      <h1>Panel — Mini Pig CR</h1>

      <div style={{ marginTop: 8, color: "#555" }}>
        <div>
          <b>Usuario:</b> {user.displayName || user.email || user.uid}
        </div>
        {user.email && (
          <div>
            <b>Email:</b> {user.email}
          </div>
        )}
      </div>

      <button
        onClick={handleLogout}
        disabled={signingOut}
        style={{
          marginTop: 20,
          padding: "10px 16px",
          background: "#eee",
          border: 0,
          borderRadius: 8,
          cursor: "pointer",
        }}
      >
        {signingOut ? "Cerrando sesión..." : "Cerrar sesión"}
      </button>
    </main>
  );
}
