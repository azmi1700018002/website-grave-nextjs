import { fetchApi } from "@/lib/api";
import AdminUserForm from "@/components/admin/AdminUserForm";

type UserRow = { id: string; email: string; nama: string; no_hp: string | null; aktif: boolean; roles: string[] };

async function getDetail(id: string) {
  return fetchApi<UserRow>(`/api/admin/users/${id}`);
}

export default async function EditUserPage({ params }: { params: { id: string } }) {
  const detail = await getDetail(params.id);
  const initial: { id: string; email: string; nama: string; no_hp?: string; aktif: boolean; roles: string[] } = {
    id: detail.id,
    email: detail.email,
    nama: detail.nama,
    no_hp: detail.no_hp || undefined,
    aktif: detail.aktif,
    roles: detail.roles || [],
  };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit Pengguna</h1>
      <AdminUserForm mode="edit" initial={initial} />
    </div>
  );
}
