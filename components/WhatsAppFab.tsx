"use client";

export default function WhatsAppFab() {
  const href =
    "https://wa.me/50672752645?text=" +
    encodeURIComponent("Hola 👋, me interesa adoptar un mini pig 🐷. ¿Podemos hablar?");

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed z-50 bottom-4 right-4 md:hidden btn-wa rounded-full px-4 py-3 shadow-lg"
      aria-label="WhatsApp"
    >
      <span className="sr-only">WhatsApp</span>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.52 3.48A11.78 11.78 0 0 0 12.064 0C5.552 0 .293 5.26.293 11.773c0 2.07.54 4.1 1.563 5.89L0 24l6.523-1.82a11.73 11.73 0 0 0 5.54 1.41h.005c6.512 0 11.771-5.26 11.771-11.772a11.69 11.69 0 0 0-3.318-8.338Z" />
      </svg>
    </a>
  );
}
