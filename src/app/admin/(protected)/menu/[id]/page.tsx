import { fetchApi } from "@/lib/api";
import AdminMenuForm from "@/components/admin/AdminMenuForm";

type Menu = { id: string; nama: string; path: string; ikon: string | null; parent_id: string | null; urutan_tampil: number; aktif: boolean };

async function getDetail(id: string) {
  return fetchApi<Menu>(`/api/admin/menu/${id}`);
}

export default async function EditMenuPage({ params }: { params: { id: string } }) {
  const detail = await getDetail(params.id);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit Menu</h1>
      <AdminMenuForm mode="edit" initial={detail} />
    </div>
  );
}

