import { fetchApi } from "@/lib/api";
import AdminKontakForm from "@/components/admin/AdminKontakForm";

async function getDetail(id: string) {
  return fetchApi<{ id: string; nama: string; no_hp: string; email: string | null; keterangan: string | null }>(`/api/admin/kontak/${id}`);
}

export default async function EditKontakPage({ params }: { params: { id: string } }) {
  const detail = await getDetail(params.id);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit Kontak</h1>
      <AdminKontakForm mode="edit" initial={detail} />
    </div>
  );
}

