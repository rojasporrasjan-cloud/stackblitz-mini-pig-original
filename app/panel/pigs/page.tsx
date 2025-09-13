"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthGate from "@/components/AuthGate";
import { auth } from "@/lib/firebase/client";
import { listPigsByOwner, deletePigById } from "@/lib/firebase/pigs";
import { Pig } from "@/lib/types/pig";

export default function MyPigsPage() {
  const [items, setItems] = useState<Pig[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const data = await listPigsByOwner(uid);
    setItems(data);
  }

  useEffect(() => {
    (async () => {
      await load();
      setLoading(false);
    })();
  }, []);

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (!confirm("¿Eliminar este mini pig?")) return;
    await deletePigById(id);
    await load();
  };

  return (
    <AuthGate>
      <main className="min-h-screen bg-gray-50 px-4 py-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-semibold">Mis mini pigs</h1>
            <Link
              href="/panel/pigs/new"
              className="rounded bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              + Nuevo
            </Link>
          </div>

          {loading ? (
            <p>Cargando…</p>
          ) : items.length === 0 ? (
            <p className="text-gray-500">No has creado mini pigs aún.</p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <li key={p.id} className="rounded-xl bg-white p-4 shadow ring-1 ring-black/5">
                  <h2 className="text-lg font-medium">{p.name}</h2>
                  <p className="text-sm text-gray-600">
                    {p.ageMonths} meses · ₡{p.priceCRC.toLocaleString("es-CR")}
                  </p>
                  <div className="mt-3 flex gap-3">
                    <Link
                      href={`/mini-pigs/${p.id}`}
                      className="text-sm text-rose-600 hover:underline"
                    >
                      Ver
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </AuthGate>
  );
}
