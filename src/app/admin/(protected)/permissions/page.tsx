import { fetchApi } from "@/lib/api";
import PermissionSwitch from "@/components/admin/PermissionSwitch";

type Role = { id: string; nama: string };
type Menu = { id: string; nama: string; path: string };
type Perm = { peran_id: string; menu_id: string; boleh_lihat: boolean; boleh_buat: boolean; boleh_ubah: boolean; boleh_hapus: boolean };

async function load() {
  return fetchApi<{ roles: Role[]; menus: Menu[]; permissions: Perm[] }>(`/api/admin/permissions`);
}

export default async function PermissionsPage() {
  const { roles, menus, permissions } = await load();
  const permMap = new Map<string, Perm>();
  for (const p of permissions) permMap.set(`${p.peran_id}:${p.menu_id}`, p);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Izin Peran × Menu</h1>
      <div className="space-y-4">
        {menus.map((m) => (
          <div key={m.id} className="rounded-xl border border-foreground/10 overflow-hidden">
            <div className="bg-foreground/5 px-4 py-2 flex items-center justify-between">
              <div className="font-semibold">{m.nama}</div>
              <div className="text-xs text-foreground/60">{m.path}</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm/6">
                <thead>
                  <tr>
                    <th className="text-left p-3">Peran</th>
                    <th className="text-left p-3">Lihat</th>
                    <th className="text-left p-3">Buat</th>
                    <th className="text-left p-3">Ubah</th>
                    <th className="text-left p-3">Hapus</th>
                  </tr>
                </thead>
                <tbody>
                  {roles.map((r) => {
                    const key = `${r.id}:${m.id}`;
                    const p = permMap.get(key) || { peran_id: r.id, menu_id: m.id, boleh_lihat: false, boleh_buat: false, boleh_ubah: false, boleh_hapus: false };
                    return (
                      <tr key={r.id} className="border-t border-foreground/10">
                        <td className="p-3">{r.nama}</td>
                        <td className="p-3"><PermissionSwitch peranId={r.id} menuId={m.id} field="boleh_lihat" initial={p.boleh_lihat} /></td>
                        <td className="p-3"><PermissionSwitch peranId={r.id} menuId={m.id} field="boleh_buat" initial={p.boleh_buat} /></td>
                        <td className="p-3"><PermissionSwitch peranId={r.id} menuId={m.id} field="boleh_ubah" initial={p.boleh_ubah} /></td>
                        <td className="p-3"><PermissionSwitch peranId={r.id} menuId={m.id} field="boleh_hapus" initial={p.boleh_hapus} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

