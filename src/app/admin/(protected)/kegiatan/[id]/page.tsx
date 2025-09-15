import { fetchApi } from "@/lib/api";
import AdminKegiatanForm from "@/components/admin/AdminKegiatanForm";

async function getDetail(id: string) {
  return fetchApi<{ id: string; judul: string; isi: string; url_gambar_sampul: string | null }>(`/api/admin/kegiatan/${id}`);
}

export default async function EditKegiatanPage({ params }: { params: { id: string } }) {
  const detail = await getDetail(params.id);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit Kegiatan</h1>
      <AdminKegiatanForm mode="edit" initial={detail} />
    </div>
  );
}

