// components/PigCard.tsx
import Link from "next/link";

type PigCardProps = {
  pig: any;
};

function toDateSafe(createdAt: any): Date | null {
  if (createdAt && typeof createdAt === "object" && typeof createdAt.toDate === "function") {
    try {
      return createdAt.toDate();
    } catch {
      return null;
    }
  }
  if (typeof createdAt === "string") {
    const d = new Date(createdAt);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof createdAt === "number") {
    const d = new Date(createdAt);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

// --- Cloudinary helpers ---
function isCloudinaryUrl(url: string): boolean {
  return typeof url === "string" && url.includes("res.cloudinary.com/");
}
function optimizeCloudinary(url: string, width = 1200): string {
  if (!isCloudinaryUrl(url)) return url;
  const marker = "/upload/";
  const idx = url.indexOf(marker);
  if (idx === -1) return url;
  const before = url.slice(0, idx + marker.length);
  const after = url.slice(idx + marker.length);
  if (/f_auto|q_auto|w_\d+/.test(after)) return url;
  return `${before}f_auto,q_auto,w_${width}/${after}`;
}
function findFirstImageUrl(pig: any): string | null {
  if (!pig || typeof pig !== "object") return null;

  const accept = (s: any) =>
    typeof s === "string" && s.trim().startsWith("http") ? s.trim() : null;

  const arrays = [pig.images, pig.photos, pig.gallery, pig.imageUrls];
  for (const arr of arrays) {
    if (typeof arr === "string") {
      const c = accept(arr);
      if (c) return c;
    }
    if (Array.isArray(arr)) {
      for (const item of arr) {
        if (typeof item === "string") {
          const c = accept(item);
          if (c) return c;
        } else if (item && typeof item === "object") {
          const cand = item.secure_url || item.url || item.href || item.src || null;
          const c = accept(cand);
          if (c) return c;
        }
      }
    }
  }

  const singles = [
    pig.imageUrl,
    pig.imageURL,
    pig.image,
    pig.photoUrl,
    pig.photo,
    pig.cover,
    pig.coverImage,
    pig.thumbnail,
    pig.url,
    pig.secure_url,
  ];
  for (const s of singles) {
    const c = accept(s);
    if (c) return c;
  }

  const cloud = pig.cloudinary || pig.assets || null;
  if (cloud && typeof cloud === "object") {
    const c = accept(cloud.secure_url || cloud.url || cloud.src || cloud.href || null);
    if (c) return c;
  }

  return null;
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

export default function PigCard({ pig }: PigCardProps) {
  const rawCover = findFirstImageUrl(pig);
  const cover = rawCover ? optimizeCloudinary(rawCover, 1200) : null;

  const createdAt = toDateSafe(pig?.createdAt);
  const sex = displaySex(pig?.sex);
  const ageLabel = displayAge(pig);
  const isPublic =
    typeof pig?.visibility === "boolean"
      ? pig.visibility
      : String(pig?.visibility ?? "").toLowerCase() === "public";

  const desc = typeof pig?.description === "string" ? pig.description.trim() : "";
  const shortDesc = desc.length > 120 ? desc.slice(0, 120) + "…" : desc;

  const href = `/adopciones/${pig?.id}`;

  return (
    <article
      className="
        group overflow-hidden rounded-2xl
        border border-stone-200 bg-white
        shadow-sm transition hover:shadow-md
      "
    >
      {/* Imagen clickeable */}
      <Link href={href} className="block">
        <div
          className="relative w-full overflow-hidden bg-amber-100"
          style={{ aspectRatio: "4 / 3" }}
        >
          {cover ? (
            <img
              src={cover}
              alt={pig?.name ?? "Mini pig"}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] block"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-4xl">
              🐷
            </div>
          )}

          <div className="absolute top-2 left-2 flex flex-wrap gap-2">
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
            {ageLabel && (
              <span className="rounded-md bg-stone-800/80 px-2 py-1 text-xs font-medium text-white shadow">
                {ageLabel}
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="p-4">
        <Link href={href} className="block">
          <h3 className="truncate text-lg font-semibold text-[#2B2A28]">
            {pig?.name ?? "Mini pig"}
          </h3>
        </Link>

        {shortDesc && <p className="mt-1 text-sm text-[#6B625B]">{shortDesc}</p>}

        <div className="mt-3 flex items-center justify-between text-sm text-stone-600">
          {createdAt && <span>Publicado: {createdAt.toLocaleDateString("es-CR")}</span>}
          {typeof pig?.price !== "undefined" && pig.price !== null && (
            <span className="font-semibold text-[#2B2A28]">
              ₡{new Intl.NumberFormat("es-CR").format(Number(pig.price))}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
