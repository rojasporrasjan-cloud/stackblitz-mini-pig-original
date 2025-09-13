"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getPigById } from "@/lib/firebase/pigs";
import { Pig } from "@/lib/types/pig";

export default function PigDetailPage() {
  const params = useParams<{ id: string }>();
  const [pig, setPig] = useState<Pig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    (async () => {
      try {
        const data = await getPigById(params.id);
        setPig(data);
      } finally {
        setLoading(false);
      }
    })();
  }, [params?.id]);

  if (loading) return <div className="min-h-screen grid place-items-center">Cargando…</div>;
  if (!pig) return <div className="p-6">No encontrado.</div>;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/mini-pigs" className="text-sm text-rose-600 hover:underline">← Volver</Link>
        <h1 className="mt-3 text-2xl font-semibold">{pig.name}</h1>
        <p className="text-gray-600">
          {pig.ageMonths} meses · ₡{pig.priceCRC.toLocaleString("es-CR")} · {pig.available ? "Disponible" : "No disponible"}
        </p>
        {pig.description && <p className="mt-4 text-gray-700">{pig.description}</p>}
        {pig.color && <p className="mt-2 text-gray-600">Color: {pig.color}</p>}
        {pig.weightKg && <p className="mt-1 text-gray-600">Peso: {pig.weightKg} kg</p>}
      </div>
    </main>
  );
}
