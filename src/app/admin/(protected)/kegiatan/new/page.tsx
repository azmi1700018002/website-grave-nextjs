import AdminKegiatanForm from "@/components/admin/AdminKegiatanForm";

export default async function NewKegiatanPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tambah Kegiatan</h1>
      <AdminKegiatanForm mode="create" />
    </div>
  );
}

