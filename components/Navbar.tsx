"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Número de WhatsApp (CR = 506) */
const WHATSAPP_NUMBER = "50672752645";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/adopciones", label: "Adopciones" },
  { href: "/servicios", label: "Servicios" },
  { href: "/blog", label: "Blog" },
  { href: "/contacto", label: "Contacto" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const waText = encodeURIComponent("Hola 👋, me interesa adoptar un mini pig 🐷. ¿Podemos hablar?");
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`;

  return (
    <header
      className={`sticky top-0 z-50 bg-white/80 backdrop-blur border-b transition-shadow ${
        scrolled ? "shadow-md" : ""
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
        {/* Marca */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-lg md:text-xl font-extrabold tracking-tight">
            Yo Tengo un <span className="text-pink-600">Mini Pig</span>
          </span>
        </Link>

        {/* Navegación desktop */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative text-sm transition-colors ${
                  active ? "text-pink-700 font-semibold" : "text-pink-700 hover:text-pink-700"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-pink-600 rounded" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Acciones (desktop) */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-wa text-sm px-3 py-2 rounded-md"
            aria-label="Contactar por WhatsApp"
          >
            {/* Ícono WhatsApp: hereda color blanco via currentColor */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M20.52 3.48A11.78 11.78 0 0 0 12.064 0C5.552 0 .293 5.26.293 11.773c0 2.07.54 4.1 1.563 5.89L0 24l6.523-1.82a11.73 11.73 0 0 0 5.54 1.41h.005c6.512 0 11.771-5.26 11.771-11.772a11.69 11.69 0 0 0-3.318-8.338ZM12.07 21.33h-.004a9.54 9.54 0 0 1-4.86-1.33l-.35-.209-3.873 1.082 1.036-3.77-.228-.387A9.54 9.54 0 0 1 2.51 11.77c0-5.26 4.29-9.55 9.56-9.55 2.556 0 4.958.996 6.77 2.807a9.51 9.51 0 0 1 2.79 6.744c0 5.26-4.29 9.56-9.56 9.56Zm5.498-7.164c-.301-.149-1.78-.879-2.057-.979-.276-.1-.477-.149-.678.15-.201.298-.779.978-.955 1.177-.176.199-.352.224-.653.075-.301-.149-1.27-.467-2.42-1.489-.895-.797-1.5-1.78-1.676-2.078-.176-.298-.019-.46.13-.609.134-.134.299-.349.448-.523.149-.175.199-.299.298-.498.099-.199.05-.373-.025-.523-.074-.149-.678-1.636-.93-2.24-.244-.586-.492-.507-.678-.516l-.579-.01c-.2 0-.523.075-.797.373-.276.298-1.05 1.025-1.05 2.499 0 1.475 1.076 2.898 1.226 3.097.149.199 2.116 3.229 5.125 4.523.717.31 1.277.494 1.713.632.72.229 1.375.197 1.893.119.577-.086 1.78-.726 2.033-1.427.253-.701.253-1.301.176-1.427-.074-.124-.272-.199-.573-.348Z" />
            </svg>
            <span>WhatsApp</span>
          </a>

          <Link
            href="/login"
            className="text-sm text-purple-950 px-3 py-2 border border-gray-500 hover:border-pink-600 hover:text-pink-700 rounded-md transition"
          >
            Ingresar
          </Link>
        </div>

        {/* Botón menú móvil */}
        <button
          className="md:hidden text-2xl"
          onClick={() => setOpen((v) => !v)}
          aria-label="Abrir menú"
        >
          ☰
        </button>
      </div>

      {/* Menú móvil */}
      {open && (
        <div className="md:hidden border-t bg-white">
          <nav className="mx-auto max-w-6xl px-4 py-2 flex flex-col">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`py-3 text-base ${
                    active ? "text-green-700 font-semibold" : "text-gray-800"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="py-2 flex items-center gap-2">
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa flex-1 justify-center text-sm px-3 py-2 rounded-md"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path d="M20.52 3.48A11.78 11.78 0 0 0 12.064 0C5.552 0 .293 5.26.293 11.773c0 2.07.54 4.1 1.563 5.89L0 24l6.523-1.82a11.73 11.73 0 0 0 5.54 1.41h.005c6.512 0 11.771-5.26 11.771-11.772a11.69 11.69 0 0 0-3.318-8.338ZM12.07 21.33h-.004a9.54 9.54 0 0 1-4.86-1.33l-.35-.209-3.873 1.082 1.036-3.77-.228-.387A9.54 9.54 0 0 1 2.51 11.77c0-5.26 4.29-9.55 9.56-9.55 2.556 0 4.958.996 6.77 2.807a9.51 9.51 0 0 1 2.79 6.744c0 5.26-4.29 9.56-9.56 9.56Zm5.498-7.164c-.301-.149-1.78-.879-2.057-.979-.276-.1-.477-.149-.678.15-.201.298-.779.978-.955 1.177-.176.199-.352.224-.653.075-.301-.149-1.27-.467-2.42-1.489-.895-.797-1.5-1.78-1.676-2.078-.176-.298-.019-.46.13-.609.134-.134.299-.349.448-.523.149-.175.199-.299.298-.498.099-.199.05-.373-.025-.523-.074-.149-.678-1.636-.93-2.24-.244-.586-.492-.507-.678-.516l-.579-.01c-.2 0-.523.075-.797.373-.276.298-1.05 1.025-1.05 2.499 0 1.475 1.076 2.898 1.226 3.097.149.199 2.116 3.229 5.125 4.523.717.31 1.277.494 1.713.632.72.229 1.375.197 1.893.119.577-.086 1.78-.726 2.033-1.427.253-.701.253-1.301.176-1.427-.074-.124-.272-.199-.573-.348Z" />
                </svg>
                <span>WhatsApp</span>
              </a>

              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="flex-1 text-center text-sm px-3 py-2 border border-gray-300 rounded-md hover:border-green-600 hover:text-green-700 transition"
              >
                Acceder
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
