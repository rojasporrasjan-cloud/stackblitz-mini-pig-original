"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import BackButton from "@/components/BackButton";

const ADMIN_UID = "1yDSaHaPNpShxXK7Qr2iaO2Xwka2";
const PAGE_BG = "page-gradient-peach";

export default function EditPigPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>(null);

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user || user.uid !== ADMIN_UID) {
        router.push("/");
        return;
      }

      setAuthorized(true);
      const snap = await getDoc(doc(db, "pigs", id));
      if (!snap.exists()) {
        alert("Cerdito no encontrado");
        router.push("/admin/pigs");
        return;
      }

      const data = snap.data() as any;
      setForm({
        ...data,
        price: String(data.price ?? ""),
        ageMonths: String(data.ageMonths ?? ""),
        images: Array.isArray(data.images)
          ? data.images.map((url: string) => ({ url }))
          : [],
      });
      setLoading(false);
    });

    return () => unsub();
  }, [id, router]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setForm((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const previews = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setForm((prev: any) => ({
      ...prev,
      images: [...prev.images, ...previews],
    }));
  };

  const removeImage = (index: number) => {
    const updated = [...form.images];
    updated.splice(index, 1);
    setForm((prev: any) => ({ ...prev, images: updated }));
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        images: form.images.map((img: any) =>
          typeof img === "string" ? img : img.url
        ),
        price: Number(form.price),
        ageMonths: Number(form.ageMonths),
      };
      await updateDoc(doc(db, "pigs", id), payload);
      router.push("/admin/pigs");
    } catch (err) {
      console.error("Error al actualizar cerdito:", err);
      alert("Hubo un error al guardar los cambios.");
    }
  };

  if (loading) return <p className="p-8">Cargando...</p>;
  if (!authorized || !form) return null;

  return (
    <div className={`min-h-screen ${PAGE_BG} text-[#2B2A28] px-4 py-10`}>
      <main className="p-8 max-w-3xl mx-auto">
        <div className="mb-4">
          <BackButton />
        </div>

        <header className="mb-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#8B5E34]">
            Editar cerdito 🐷
          </h1>
          <p className="text-sm text-[#6B625B]">
            Ajusta la información y conserva el estilo del catálogo.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="card space-y-6">
          <div>
            <label className="block font-medium">Nombre</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>

          <div>
            <label className="block font-medium">Precio (₡)</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>

          <div>
            <label className="block font-medium">Descripción</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
              rows={4}
            />
          </div>

          <div>
            <label className="block font-medium">Sexo</label>
            <select
              name="sex"
              value={form.sex}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
            >
              <option value="">Seleccionar</option>
              <option value="hembra">Hembra</option>
              <option value="macho">Macho</option>
            </select>
          </div>

          <div>
            <label className="block font-medium">Edad (meses)</label>
            <input
              type="number"
              name="ageMonths"
              value={form.ageMonths}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block font-medium">Visibilidad</label>
            <select
              name="visibility"
              value={form.visibility}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
            >
              <option value="public">Público</option>
              <option value="private">Privado</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-2">Imágenes</label>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary mb-4"
            >
              📁 Elegir imágenes
            </button>

            <input
              type="file"
              accept="image/*"
              multiple
              ref={fileInputRef}
              onChange={handleImageSelect}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-4">
              {form.images.map((img: any, index: number) => (
                <div key={index} className="relative group">
                  <img
                    src={typeof img === "string" ? img : img.url}
                    alt={`Imagen ${index + 1}`}
                    className="w-full aspect-[4/3] object-cover rounded border"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-white/80 text-red-600 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition"
                  >
                    Quitar
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-primary">
            Guardar cambios
          </button>
        </form>
      </main>
    </div>
  );
}
