import { fetchApi } from "@/lib/api";
import AdminTataTertibForm from "@/components/admin/AdminTataTertibForm";

async function getDetail(id: string) {
  return fetchApi<{ id: string; judul: string; isi: string }>(`/api/admin/tata-tertib/${id}`);
}

export default async function EditTataTertibPage({ params }: { params: { id: string } }) {
  const detail = await getDetail(params.id);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit Tata Tertib</h1>
      <AdminTataTertibForm mode="edit" initial={detail} />
    </div>
  );
}

