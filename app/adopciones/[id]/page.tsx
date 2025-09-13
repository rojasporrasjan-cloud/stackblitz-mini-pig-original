"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { doc, getDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase.client";
import Link from "next/link";

type PigDoc = {
  id?: string;
  name?: string;
  visibility?: "public" | "private" | string | boolean;
  createdAt?: any;
  description?: string;
  price?: number | string;
  images?: any;
  sex?: string;
  ageMonths?: number;
  age?: string;
  [k: string]: any;
};

function toDateSafe(createdAt: any): Date | null {
  if (createdAt && typeof createdAt === "object" && typeof createdAt.toDate === "function") {
    try {
      return (createdAt as Timestamp).toDate();
    } catch {
      return null;
    }
  }
  if (typeof createdAt === "string" || typeof createdAt === "number") {
    const d = new Date(createdAt);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function isCloudinaryUrl(url: string): boolean {
  return typeof url === "string" && url.includes("res.cloudinary.com/");
}
function optimizeCloudinary(url: string, width = 1600): string {
  if (!isCloudinaryUrl(url)) return url;
  const marker = "/upload/";
  const idx = url.indexOf(marker);
  if (idx === -1) return url;
  const before = url.slice(0, idx + marker.length);
  const after = url.slice(idx + marker.length);
  if (/f_auto|q_auto|w_\d+/.test(after)) return url;
  return `${before}f_auto,q_auto,w_${width}/${after}`;
}
function findAllImageUrls(pig: any): string[] {
  const out: string[] = [];
  const pushIf = (s: any) => {
    if (typeof s === "string" && s.trim().startsWith("http")) out.push(s.trim());
  };

  const arrays = [pig?.images, pig?.photos, pig?.gallery, pig?.imageUrls];
  for (const arr of arrays) {
    if (Array.isArray(arr)) {
      for (const item of arr) {
        if (typeof item === "string") pushIf(item);
        else if (item && typeof item === "object") {
          const cand = item.secure_url || item.url || item.src || item.href || null;
          pushIf(cand);
        }
      }
    } else if (typeof arr === "string") {
      pushIf(arr);
    }
  }

  const singles = [
    pig?.imageUrl,
    pig?.imageURL,
    pig?.image,
    pig?.photoUrl,
    pig?.photo,
    pig?.cover,
    pig?.coverImage,
    pig?.thumbnail,
    pig?.url,
    pig?.secure_url,
  ];
  for (const s of singles) pushIf(s);

  const cloud = pig?.cloudinary || pig?.assets;
  if (cloud && typeof cloud === "object") {
    const cand = cloud.secure_url || cloud.url || cloud.src || cloud.href || null;
    pushIf(cand);
  }

  return Array.from(new Set(out));
}

function displaySex(raw: any): string | null {
  if (!raw) return null;
  const s = String(raw).toLowerCase();
  if (["hembra", "female", "f"].includes(s)) return "Hembra";
  if (["macho", "male", "m"].includes(s)) return "Macho";
  return null;
}
function displayAge(pig: any): string | null {
  if (typeof pig?.ageMonths === "number") {
    const m = pig.ageMonths;
    if (m <= 0) return "Recién nacido";
    if (m === 1) return "1 mes";
    if (m < 12) return `${m} meses`;
    const years = Math.floor(m / 12);
    const rest = m % 12;
    return rest ? `${years}a ${rest}m` : `${years} años`;
  }
  if (typeof pig?.age === "string" && pig.age.trim()) return pig.age.trim();
  return null;
}

export default function PigDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [pig, setPig] = useState<PigDoc | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setErr(null);
        const snap = await getDoc(doc(db, "pigs", id));
        if (!snap.exists()) {
          setErr("Este mini pig no existe o fue retirado.");
          setPig(null);
          return;
        }
        setPig({ id: snap.id, ...snap.data() });
      } catch (e: any) {
        console.error(e);
        setErr(e?.message || "Error al cargar el mini pig");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const imagesRaw = useMemo(() => (pig ? findAllImageUrls(pig) : []), [pig]);
  const images = useMemo(() => imagesRaw.map((u) => optimizeCloudinary(u, 1600)), [imagesRaw]);
  const cover = images[activeIdx] || images[0] || null;

  const createdAt = pig ? toDateSafe(pig.createdAt) : null;
  const sex = pig ? displaySex(pig.sex) : null;
  const age = pig ? displayAge(pig) : null;
  const isPublic =
    pig &&
    (typeof pig.visibility === "boolean"
      ? pig.visibility
      : String(pig.visibility ?? "").toLowerCase() === "public");

  const desc = pig && typeof pig.description === "string" ? pig.description.trim() : "";

  const whatsappNumber = "50672752645";
  const utmParams = new URLSearchParams({
    utm_source: "site",
    utm_medium: "whatsapp",
    utm_campaign: "pig_detail",
  });
  
  const waHref =
    "https://wa.me/" +
    whatsappNumber +
    "?text=" +
    encodeURIComponent(`Hola, me interesa ${pig?.name ?? "un mini pig"} 🐷`) +
    "&" +
    utmParams.toString();
  

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4">
        <Link
          href="/adopciones"
          className="inline-flex items-center gap-2 text-sm text-[#8B5E34] hover:text-[#6F4421]"
        >
          ← Volver a Adopciones
        </Link>
      </div>

      {loading && (
        <div className="rounded-2xl border bg-white p-8 shadow-sm">
          <div className="animate-pulse" style={{ aspectRatio: "16 / 10", background: "#eee" }} />
          <div className="mt-4 space-y-3">
            <div className="h-5 w-1/3 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
            <div className="h-16 w-full bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      )}

      {err && !loading && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <p className="font-medium">Ocurrió un problema</p>
          <p className="text-sm mt-1">{err}</p>
        </div>
      )}

      {!loading && !err && pig && (
        <article className="grid gap-8 md:grid-cols-2">
          {/* Galería */}
          <div className="rounded-2xl border bg-white shadow-sm overflow-hidden">
            <div
              className="relative w-full overflow-hidden bg-amber-100"
              style={{ aspectRatio: "16 / 10" }}
            >
              {cover ? (
                <img
                  src={cover}
                  alt={pig.name ?? "Mini pig"}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02] block"
                  loading="eager"
                  decoding="async"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-6xl">
                  🐷
                </div>
              )}

              <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                {isPublic && (
                  <span className="rounded-md bg-green-700/90 px-2 py-1 text-xs font-semibold text-white shadow">
                    Disponible
                  </span>
                )}
                {sex && (
                  <span className="rounded-md bg-amber-600/90 px-2 py-1 text-xs font-medium text-white shadow">
                    {sex}
                  </span>
                )}
                {age && (
                  <span className="rounded-md bg-stone-800/80 px-2 py-1 text-xs font-medium text-white shadow">
                    {age}
                  </span>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="p-3 flex gap-3 overflow-x-auto">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    onClick={() => setActiveIdx(i)}
                    className={[
                      "relative shrink-0 rounded-lg overflow-hidden border",
                      i === activeIdx
                        ? "border-[#8B5E34] ring-2 ring-[#8B5E34]/30"
                        : "border-stone-300 hover:border-stone-400",
                    ].join(" ")}
                    style={{ width: 96, height: 72 }}
                    aria-label={`Imagen ${i + 1}`}
                    type="button"
                  >
                    <img
                      src={optimizeCloudinary(src, 320)}
                      alt={`Mini pig ${i + 1}`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Detalles */}
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{pig.name ?? "Mini pig"}</h1>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[#6B625B]">
              {createdAt && <span>Publicado: {createdAt.toLocaleDateString("es-CR")}</span>}
              {typeof pig.price !== "undefined" && pig.price !== null && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#2B2A28]">
                  Precio: ₡{new Intl.NumberFormat("es-CR").format(Number(pig.price))}
                </span>
              )}
            </div>

            {desc && (
              <p className="mt-4 text-[15px] leading-relaxed text-[#2B2A28]">
                {desc}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                data-gtag-context="pig_detail"
                data-gtag-pig-id={pig.id}
                data-gtag-pig-name={pig.name ?? "Mini pig"}
                className="inline-flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white px-4 py-2 transition-colors"
              >
                Contactar por WhatsApp
              </a>

              <Link
                href="/adopciones"
                className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white hover:bg-stone-50 text-[#2B2A28] px-4 py-2 transition-colors"
              >
                Ver más mini pigs
              </Link>
            </div>
          </div>
        </article>
      )}
    </main>
  );
}
