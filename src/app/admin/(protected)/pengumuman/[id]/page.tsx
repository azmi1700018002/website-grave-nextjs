import { fetchApi } from "@/lib/api";
import AdminAnnouncementForm from "@/components/admin/AdminAnnouncementForm";

async function getDetail(id: string) {
  return fetchApi<{ id: string; judul: string; isi: string }>(`/api/admin/pengumuman/${id}`);
}

export default async function EditAnnouncementPage({ params }: { params: { id: string } }) {
  const detail = await getDetail(params.id);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit Pengumuman</h1>
      <AdminAnnouncementForm mode="edit" initial={detail} />
    </div>
  );
}

