export default function HomePage() {
  const waLink =
    "https://wa.me/50672752645?text=" +
    encodeURIComponent("Hola 👋, me interesa adoptar un mini pig 🐷. ¿Podemos hablar?");

  return (
    <main>
      {/* HERO */}
      <section className="bg-gradient-to-b from-pink-200 to-white">
        <div className="mx-auto max-w-6xl px-4 py-16 lg:py-24 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-4xl text-pink-900 md:text-5xl font-extrabold leading-tight mb-4">
              Tu nuevo mejor amigo en Costa Rica
            </h1>
            <p className="text-gray-700 text-lg mb-6">
              Mini pigs criados con amor, ideales para familias. Conoce a nuestros pequeños disponibles hoy.
            </p>
            <div className="flex flex-wrap gap-3">
              {/* PRIMARIO: Ver Adopciones (rosa, no rojo) */}
              <a
                href="/adopciones"
                className="btn btn-primary px-5 py-3"
              >
                Ver Adopciones
              </a>

              {/* SECUNDARIO: WhatsApp (verde) */}
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-wa px-5 py-3"
              >
                Contáctanos
              </a>
            </div>
          </div>

          {/* Bloque visual rosado (sin imágenes externas) */}
          <div className="relative">
            <div className="aspect-[4/3] rounded-xl border shadow-sm bg-gradient-to-tr from-pink-200 to-pink-100 grid place-items-center">
              <span className="text-7xl select-none">🐷</span>
            </div>
            <div className="absolute -bottom-4 -right-4 bg-white border rounded-lg shadow px-4 py-3 hidden md:block">
              <p className="text-sm text-gray-700">
                Más de <strong>100</strong> familias felices
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Placeholder de destacados (lo conectamos a Firestore pronto) */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold mb-2">Mini pigs destacados</h2>
        <p className="text-gray-600">Pronto mostraremos aquí los mini pigs disponibles.</p>
      </section>
    </main>
  );
}
