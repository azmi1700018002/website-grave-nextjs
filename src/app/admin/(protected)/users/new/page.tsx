import AdminUserForm from "@/components/admin/AdminUserForm";

export default async function NewUserPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tambah Pengguna</h1>
      <AdminUserForm mode="create" />
    </div>
  );
}

