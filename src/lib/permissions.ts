import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";

export type PermissionAction = "lihat" | "buat" | "ubah" | "hapus";

export async function permissionAllowed(roles: string[], menuPath: string, action: PermissionAction): Promise<boolean> {
  // Admin bypass: semua aksi diizinkan
  if (roles.includes("admin")) return true;
  if (!hasDb()) return false;
  const col = action === "lihat" ? "boleh_lihat"
    : action === "buat" ? "boleh_buat"
    : action === "ubah" ? "boleh_ubah"
    : "boleh_hapus";
  const res = await query<{ allowed: boolean }>(
    `SELECT EXISTS (
       SELECT 1
       FROM peran_menu pm
       JOIN peran r ON r.id = pm.peran_id AND r.aktif = true
       JOIN menu m ON m.id = pm.menu_id AND m.aktif = true
       WHERE r.nama = ANY($1::text[]) AND m.path = $2 AND pm.${col} = true
     ) AS allowed`,
    [roles, menuPath]
  );
  return !!res?.rows?.[0]?.allowed;
}

export async function assertPermission(menuPath: string, action: PermissionAction): Promise<void> {
  const auth = await getAuth();
  if (!auth) throw new Error("unauthorized");
  const ok = await permissionAllowed(auth.roles || [], menuPath, action);
  if (!ok) throw new Error("forbidden");
}
