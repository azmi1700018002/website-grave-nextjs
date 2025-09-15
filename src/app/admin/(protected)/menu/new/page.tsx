import AdminMenuForm from "@/components/admin/AdminMenuForm";

export default async function NewMenuPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tambah Menu</h1>
      <AdminMenuForm mode="create" />
    </div>
  );
}

