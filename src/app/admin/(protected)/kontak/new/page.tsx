import AdminKontakForm from "@/components/admin/AdminKontakForm";

export default async function NewKontakPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tambah Kontak</h1>
      <AdminKontakForm mode="create" />
    </div>
  );
}

