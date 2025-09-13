// app/admin/layout.tsx
import "@/app/globals.css";
import Link from "next/link";
import { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#F4F1EA] text-[#2B2A28]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#FFF8F2] border-r p-6 space-y-8 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-[#8B5E34]">Panel de Control 🐽</h2>
        </div>

        <nav className="space-y-4 text-sm font-medium">
          <Link href="/admin/pigs" className="block hover:underline">
            📋 Cerditos
          </Link>
          <Link href="/admin/admins" className="block hover:underline">
            👥 Usuarios admin
          </Link>
          <Link href="/admin/ventas" className="block hover:underline">
            🛒 Ventas
          </Link>
          <Link href="/admin/finanzas" className="block hover:underline">
            💰 Finanzas
          </Link>
          <Link href="/admin/configuracion" className="block hover:underline">
            ⚙️ Configuración
          </Link>
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
