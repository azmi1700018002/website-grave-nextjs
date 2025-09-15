import AdminTataTertibForm from "@/components/admin/AdminTataTertibForm";

export default async function NewTataTertibPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tambah Tata Tertib</h1>
      <AdminTataTertibForm mode="create" />
    </div>
  );
}

