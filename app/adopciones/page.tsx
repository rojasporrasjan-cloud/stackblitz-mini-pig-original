"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  DocumentData,
  QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase.client";
import PigCard from "@/components/PigCard";

type PigDoc = {
  id: string;
  name?: string;
  visibility?: "public" | "private" | string | boolean;
  createdAt?: any; // Firestore Timestamp | string | number | undefined
  images?: string[] | any;
  sex?: string; // macho/hembra (o variantes)
  [k: string]: any;
};

const PAGE_SIZE = 9;

function toMillis(createdAt: any): number {
  if (createdAt && typeof createdAt === "object" && "toDate" in createdAt) {
    try {
      return (createdAt as Timestamp).toDate().getTime();
    } catch {
      return 0;
    }
  }
  if (typeof createdAt === "string") {
    const t = Date.parse(createdAt);
    return Number.isNaN(t) ? 0 : t;
  }
  if (typeof createdAt === "number") {
    return createdAt;
  }
  return 0;
}

function isPublicVisibility(v: PigDoc["visibility"]): boolean {
  if (typeof v === "boolean") return v;
  const s = String(v ?? "").trim().toLowerCase();
  return s === "public";
}

function normalizeSex(raw: any): "hembra" | "macho" | null {
  if (!raw) return null;
  const s = String(raw).trim().toLowerCase();
  if (["hembra", "female", "f"].includes(s)) return "hembra";
  if (["macho", "male", "m"].includes(s)) return "macho";
  return null;
}

export default function AdopcionesPage() {
  const [pigs, setPigs] = useState<PigDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Paginación (server mode)
  const [lastDoc, setLastDoc] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);

  // Fallback (client mode si falta índice)
  const [mode, setMode] = useState<"server" | "client">("server");
  const [clientAll, setClientAll] = useState<PigDoc[]>([]);
  const [clientCursor, setClientCursor] = useState(0);

  // Filtro UI (cliente)
  const [sexFilter, setSexFilter] = useState<"all" | "hembra" | "macho">("all");

  const mapDoc = (d: any) => {
    const data = d.data ? d.data() : d; // en fallback ya viene como objeto
    return {
      id: d.id ?? data.id ?? Math.random().toString(36).slice(2),
      ...data,
      _createdAtMs: toMillis((data as any)?.createdAt),
    } as PigDoc & { _createdAtMs: number };
  };

  const loadFirstPage = useCallback(async () => {
    try {
      setLoading(true);
      setErr(null);

      // Intento principal (índice): filtro + orden + limit
      try {
        const q = query(
          collection(db, "pigs"),
          where("visibility", "==", "public"), // si usas booleano, cambia a true
          orderBy("createdAt", "desc"),
          limit(PAGE_SIZE)
        );
        const snap = await getDocs(q);
        const items = snap.docs.map(mapDoc);

        setPigs(items);
        setLastDoc(snap.docs.length ? snap.docs[snap.docs.length - 1] : null);
        setHasMore(snap.size === PAGE_SIZE);
        setMode("server");

        console.log("[Adopciones] modo=server, primera página:", items.length);
      } catch (e) {
        // Fallback: sin índice, traemos todo y paginamos en cliente
        console.warn("[Adopciones] Sin índice. Fallback cliente:", e);
        const snap = await getDocs(collection(db, "pigs"));
        const all = snap.docs
          .map(mapDoc)
          .filter((p) => isPublicVisibility(p.visibility))
          .sort((a, b) => (b as any)._createdAtMs - (a as any)._createdAtMs);

        const first = all.slice(0, PAGE_SIZE);
        setPigs(first);
        setClientAll(all);
        setClientCursor(first.length);
        setHasMore(all.length > first.length);
        setMode("client");

        console.log("[Adopciones] modo=client, total:", all.length, "mostrados:", first.length);
      }
    } catch (e: any) {
      console.error(e);
      setErr(e?.message || "Error al cargar los mini pigs");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore) return;

    if (mode === "server") {
      if (!lastDoc) {
        setHasMore(false);
        return;
      }
      try {
        setLoadingMore(true);
        const q = query(
          collection(db, "pigs"),
          where("visibility", "==", "public"), // o true si usas boolean
          orderBy("createdAt", "desc"),
          startAfter(lastDoc),
          limit(PAGE_SIZE)
        );
        const snap = await getDocs(q);
        const items = snap.docs.map(mapDoc);

        setPigs((prev) => [...prev, ...items]);
        setLastDoc(snap.docs.length ? snap.docs[snap.docs.length - 1] : null);
        setHasMore(snap.size === PAGE_SIZE);

        console.log("[Adopciones] loadMore server:", items.length);
      } catch (e) {
        console.warn("[Adopciones] loadMore server falló:", e);
        setErr("No se pudo cargar más. Intenta nuevamente.");
      } finally {
        setLoadingMore(false);
      }
    } else {
      // modo cliente
      const next = clientAll.slice(clientCursor, clientCursor + PAGE_SIZE);
      setPigs((prev) => [...prev, ...next]);
      setClientCursor(clientCursor + next.length);
      setHasMore(clientCursor + next.length < clientAll.length);

      console.log("[Adopciones] loadMore client:", next.length);
    }
  }, [mode, hasMore, loadingMore, lastDoc, clientAll, clientCursor]);

  useEffect(() => {
    loadFirstPage();
  }, [loadFirstPage]);

  // Derivamos visibles según filtro (cliente)
  const visiblePigs = useMemo(() => {
    if (sexFilter === "all") return pigs;
    return pigs.filter((p) => normalizeSex(p.sex) === sexFilter);
  }, [pigs, sexFilter]);

  // WhatsApp CTA (estado vacío)
  const whatsappNumber = "50672752645";
  const waLink =
    "https://wa.me/" +
    whatsappNumber +
    "?text=" +
    encodeURIComponent("Hola, me interesa un mini pig 🐷");

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Adopciones</h1>
          <p className="text-[var(--muted,#6B625B)] mt-1">
            Conoce a nuestros mini pigs disponibles.
          </p>
        </div>

        {/* Contador rápido */}
        {!loading && !err && (
          <span className="text-sm text-[var(--muted,#6B625B)]">
            {visiblePigs.length} mini pig{visiblePigs.length === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {/* Filtros (cliente) */}
      <div className="mb-6 flex flex-wrap gap-2">
        <FilterChip
          active={sexFilter === "all"}
          onClick={() => setSexFilter("all")}
          label="Todos"
          data-gtag-sex-filter-value="all"
        />
        <FilterChip
          active={sexFilter === "hembra"}
          onClick={() => setSexFilter("hembra")}
          label="Hembra"
          data-gtag-sex-filter-value="hembra"
        />
        <FilterChip
          active={sexFilter === "macho"}
          onClick={() => setSexFilter("macho")}
          label="Macho"
          data-gtag-sex-filter-value="macho"
        />
      </div>

      {/* Cargando */}
      {loading && (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {err && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <p className="font-medium">Ocurrió un problema</p>
          <p className="text-sm mt-1">{err}</p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={loadFirstPage}
              className="inline-flex items-center rounded-md bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 text-sm transition-colors"
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      {/* Datos */}
      {!loading && !err && visiblePigs.length > 0 && (
        <>
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePigs.map((pig: any) => (
              <PigCard key={pig.id} pig={pig} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                data-gtag="load_more" /* GA4 */
                className="inline-flex items-center gap-2 rounded-md bg-[#8B5E34] hover:bg-[#6F4421] disabled:opacity-60 disabled:cursor-not-allowed text-white px-4 py-2 transition-colors"
              >
                {loadingMore ? (
                  <>
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Cargando…
                  </>
                ) : (
                  "Cargar más"
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* Vacío (después de filtrar) */}
      {!loading && !err && visiblePigs.length === 0 && (
        <div className="mt-10 rounded-xl border bg-white p-10 text-center">
          <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-pink-100 flex items-center justify-center">
            <span className="text-2xl">🐷</span>
          </div>
          <h2 className="text-xl font-semibold">No hay mini pigs para ese filtro</h2>
          <p className="text-[var(--muted,#6B625B)] mt-1">
            Prueba cambiando el filtro o contáctanos por WhatsApp para más información.
          </p>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            data-gtag-context="adopciones_empty" /* GA4 */
            className="inline-flex items-center gap-2 mt-4 rounded-md bg-green-600 hover:bg-green-700 text-white px-4 py-2 transition-colors"
          >
            Escríbenos
          </a>
        </div>
      )}
    </main>
  );
}

/** ------- UI: Filter Chip ------- */
function FilterChip({
  active,
  onClick,
  label,
  ...props
}: {
  active: boolean;
  onClick: () => void;
  label: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      onClick={onClick}
      {...props}
      className={[
        "inline-flex items-center rounded-full border px-3 py-1.5 text-sm transition-colors",
        active
          ? "bg-[#8B5E34] text-white border-transparent"
          : "bg-white text-[#2B2A28] border-stone-300 hover:bg-stone-50",
      ].join(" ")}
      aria-pressed={active}
      type="button"
    >
      {label}
    </button>
  );
}

/** ------- UI: Skeleton Card ------- */
function SkeletonCard() {
  return (
    <div className="rounded-2xl border bg-white overflow-hidden shadow-sm">
      <div className="animate-pulse" style={{ aspectRatio: "4 / 3", background: "#eee" }} />
      <div className="p-4 space-y-3">
        <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse" />
        <div className="h-8 w-full bg-gray-200 rounded animate-pulse" />
      </div>
    </div>
  );
}
