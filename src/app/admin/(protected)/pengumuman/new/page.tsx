import AdminAnnouncementForm from "@/components/admin/AdminAnnouncementForm";

export default async function NewAnnouncementPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tambah Pengumuman</h1>
      <AdminAnnouncementForm mode="create" />
    </div>
  );
}

