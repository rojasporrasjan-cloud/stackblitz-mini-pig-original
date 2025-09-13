// app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Navbar from "@/components/Navbar";
import Script from "next/script";
import AnalyticsListeners from "@/components/AnalyticsListeners";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yo Tengo un Mini Pig Costa Rica",
  description:
    "Tu nuevo mejor amigo en Costa Rica. Mini pigs para adopción/venta.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${poppins.className} antialiased`}>
        {/* Fondo claro + texto oscuro (tema latte) */}
        <div className="min-h-screen bg-[#F4F1EA] text-[#2B2A28]">
          <Navbar />
          {/* Listener global de GA4 (clics WhatsApp, filtros, cargar más) */}
          <AnalyticsListeners />
          {children}
          <footer className="border-t mt-12">
            <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-[#6B625B]">
              © {new Date().getFullYear()} Yo Tengo un Mini Pig Costa Rica
            </div>
          </footer>
        </div>

        {/* GA4: scripts SIEMPRE dentro del <body>, no al nivel superior y SIN entidades */}
        https://www.googletagmanager.com/gtag/js?id=G-VXG4LPS28N
      </body>
    </html>
  );
}
