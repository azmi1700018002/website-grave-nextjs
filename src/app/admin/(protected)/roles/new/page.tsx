import AdminRoleForm from "@/components/admin/AdminRoleForm";

export default async function NewRolePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tambah Peran</h1>
      <AdminRoleForm mode="create" />
    </div>
  );
}

