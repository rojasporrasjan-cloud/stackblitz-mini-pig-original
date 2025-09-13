"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, getAuth } from "firebase/auth";
import { collection, getDocs, deleteDoc, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import Link from "next/link";

const PAGE_BG = "page-gradient-peach";

export default function AdminPigsPage() {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [pigs, setPigs] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/");
        return;
      }

      const adminRef = doc(db, "admins", user.uid);
      const adminSnap = await getDoc(adminRef);

      if (!adminSnap.exists()) {
        router.push("/");
        return;
      }

      setAuthorized(true);
      const snap = await getDocs(collection(db, "pigs"));
      const docs = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setPigs(docs);
      setLoading(false);
    });

    return () => unsub();
  }, [router]);

  const handleDelete = async (id: string) => {
    const confirm = window.confirm("¿Estás seguro de eliminar este cerdito?");
    if (!confirm) return;

    try {
      await deleteDoc(doc(db, "pigs", id));
      setPigs((prev) => prev.filter((pig) => pig.id !== id));
    } catch (err) {
      console.error("Error al eliminar cerdito:", err);
      alert("Hubo un error al eliminar el cerdito.");
    }
  };

  if (loading) return <p className="p-8">Cargando...</p>;
  if (!authorized) return null;

  return (
    <div className={`min-h-screen ${PAGE_BG} text-[#2B2A28]`}>
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#8B5E34]">
              Cerditos 🐷
            </h1>
            <p className="text-sm text-[#6B625B] mt-1">
              Gestiona tus mini pigs: crea, edita y organiza.
            </p>
          </div>

          <Link href="/admin/pigs/new" className="btn-primary">
            + Nuevo cerdito
          </Link>
        </header>

        <ul className="grid gap-5 sm:grid-cols-2">
          {pigs.map((pig) => (
            <li key={pig.id} className="card group">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold">
                    {pig.name ?? "Sin nombre"}
                  </div>
                  <div className="text-sm text-[#6B625B]">
                    ₡{pig.price ?? "?"}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/admin/pigs/edit/${pig.id}`}
                    className="btn-ghost"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => handleDelete(pig.id)}
                    className="btn-ghost text-red-600"
                  >
                    Eliminar
                  </button>
                </div>
              </div>

              {pig.images?.[0] && (
                <img
                  src={pig.images[0]}
                  alt={pig.name ?? `Cerdito ${pig.id}`}
                  className="mt-3 w-full aspect-[4/3] object-cover rounded-md border shadow-sm group-hover:shadow-md transition"
                />
              )}
            </li>
          ))}
        </ul>

        {pigs.length === 0 && (
          <div className="mt-10 text-center text-[#6B625B]">
            No hay cerditos todavía. ¡Crea el primero! 🐽
          </div>
        )}
      </div>
    </div>
  );
}
