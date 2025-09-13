"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthGate from "@/components/AuthGate";
import { auth } from "@/lib/firebase/client";
import { createPig } from "@/lib/firebase/pigs";

export default function NewPigPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [ageMonths, setAgeMonths] = useState<number>(2);
  const [priceCRC, setPriceCRC] = useState<number>(0);
  const [weightKg, setWeightKg] = useState<number | undefined>(undefined);
  const [color, setColor] = useState("");
  const [description, setDescription] = useState("");
  const [available, setAvailable] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);
    try {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        setErr("No hay sesión. Inicia sesión e intenta de nuevo.");
        return;
      }
      const id = await createPig({
        name: name.trim(),
        ageMonths: Number(ageMonths),
        priceCRC: Number(priceCRC),
        weightKg: weightKg ? Number(weightKg) : undefined,
        color: color.trim() || undefined,
        description: description.trim() || undefined,
        available,
        ownerId: uid,
      });
      router.replace(`/mini-pigs/${id}`);
    } catch (e: any) {
      console.error(e);
      setErr("No se pudo crear. Revisa los datos e intenta otra vez.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthGate>
      <main className="min-h-screen bg-gray-50 px-4 py-8">
        <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow ring-1 ring-black/5">
          <h1 className="text-xl font-semibold">Nuevo mini pig</h1>
          {err && <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
          <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
            <div>
              <label className="block text-sm font-medium">Nombre</label>
              <input
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Meses de edad</label>
                <input
                  type="number"
                  min={0}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={ageMonths}
                  onChange={(e) => setAgeMonths(Number(e.target.value))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Precio (₡)</label>
                <input
                  type="number"
                  min={0}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={priceCRC}
                  onChange={(e) => setPriceCRC(Number(e.target.value))}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Peso (kg)</label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={weightKg ?? ""}
                  onChange={(e) => setWeightKg(e.target.value ? Number(e.target.value) : undefined)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Color</label>
                <input
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium">Descripción</label>
              <textarea
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
              Disponible
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded bg-rose-600 px-4 py-2 font-medium text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {submitting ? "Guardando…" : "Crear"}
            </button>
          </form>
        </div>
      </main>
    </AuthGate>
  );
}
