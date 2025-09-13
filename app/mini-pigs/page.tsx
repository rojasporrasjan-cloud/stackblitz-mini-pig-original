"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listPigsPublic } from "@/lib/firebase/pigs";
import { Pig } from "@/lib/types/pig";

export default function MiniPigsListPage() {
  const [items, setItems] = useState<Pig[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await listPigsPublic();
        setItems(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="min-h-screen grid place-items-center">Cargando…</div>;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-semibold mb-6">Mini Pigs disponibles</h1>

        {items.length === 0 ? (
          <p className="text-gray-500">No hay mini pigs publicados aún.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <li key={p.id} className="rounded-xl bg-white p-4 shadow ring-1 ring-black/5">
                <h2 className="text-lg font-medium">{p.name}</h2>
                <p className="text-sm text-gray-600">
                  {p.ageMonths} meses · ₡{p.priceCRC.toLocaleString("es-CR")}
                </p>
                <p className="mt-2 text-xs text-gray-500 line-clamp-3">{p.description || "—"}</p>
                <Link
                  href={`/mini-pigs/${p.id}`}
                  className="mt-3 inline-block text-sm text-rose-600 hover:underline"
                >
                  Ver detalle
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
