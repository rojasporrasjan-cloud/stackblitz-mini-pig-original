// app/admin/admins/page.tsx
'use client';
import { useAdminGate, useAdminsList } from '@/hooks/useAdmins';
import AdminsTable from '@/components/admin/AdminsTable';

export default function AdminAdminsPage() {
  const { user, loading, allowed } = useAdminGate();
  const { items, ready } = useAdminsList(allowed);

  if (loading) return <div className="p-6">Cargando…</div>;
  if (!user) return <div className="p-6">Iniciá sesión para continuar.</div>;
  if (!allowed) return <div className="p-6">No tenés acceso a esta sección.</div>;

  return (
    <main className="p-6 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Administradores</h1>
          <p className="text-gray-500">Agregá, quitá y visualizá UIDs de administradores.</p>
        </div>
      </header>

      {!ready ? (
        <div>Cargando admins…</div>
      ) : (
        <AdminsTable currentUid={user.uid} items={items as any} />
      )}
    </main>
  );
}
