import { fetchApi } from "@/lib/api";
import AdminRoleForm from "@/components/admin/AdminRoleForm";

type Role = { id: string; nama: string; deskripsi: string | null; aktif: boolean };

async function getDetail(id: string) {
  return fetchApi<Role>(`/api/admin/roles/${id}`);
}

export default async function EditRolePage({ params }: { params: { id: string } }) {
  const detail = await getDetail(params.id);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit Peran</h1>
      <AdminRoleForm mode="edit" initial={detail} />
    </div>
  );
}

