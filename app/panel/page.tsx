// app/panel/page.tsx
"use client";

import AuthGate from "@/components/AuthGate";
import { auth } from "@/lib/firebase/client";
import { signOut } from "firebase/auth";

export default function PanelPage() {
  const user = auth.currentUser;

  return (
    <AuthGate>
      <main className="min-h-screen bg-gradient-to-br from-rose-50 via-rose-100 to-pink-50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
        <div className="mx-auto max-w-5xl p-6 md:p-10">
          <header className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-slate-100">
                Panel — Yo Tengo un Mini Pig 🐷
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Bienvenido{user?.displayName ? `, ${user.displayName}` : ""}.
              </p>
            </div>
            <button
              onClick={() => signOut(auth)}
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-white/90"
            >
              Cerrar sesión
            </button>
          </header>

          <section className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl bg-white/70 p-5 shadow backdrop-blur-xl ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10">
              <h2 className="text-lg font-medium text-gray-900 dark:text-slate-100">Tu cuenta</h2>
              <ul className="mt-3 space-y-1 text-sm text-gray-600 dark:text-gray-300">
                <li><span className="font-medium">Email:</span> {user?.email || "—"}</li>
                <li><span className="font-medium">UID:</span> {user?.uid || "—"}</li>
                <li><span className="font-medium">Proveedor:</span> {user?.providerData?.[0]?.providerId || "—"}</li>
              </ul>
            </div>

            <div className="rounded-xl bg-white/70 p-5 shadow backdrop-blur-xl ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10">
              <h2 className="text-lg font-medium text-gray-900 dark:text-slate-100">Próximos pasos</h2>
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-gray-600 dark:text-gray-300">
                <li>Listado de mini pigs (catálogo) público.</li>
                <li>Reservas y consultas (formularios).</li>
                <li>Perfiles de usuario en Firestore.</li>
              </ol>
            </div>
          </section>
        </div>
      </main>
    </AuthGate>
  );
}
