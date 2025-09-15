import { getAuth } from "@/lib/auth";

export default async function ProfilePage() {
  const auth = await getAuth();
  const roles = auth?.roles || [];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Profil</h1>
      <div className="rounded-lg border border-foreground/10 p-4">
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-foreground/60">Email</div>
            <div className="font-medium">{auth?.email || '-'}</div>
          </div>
          <div>
            <div className="text-foreground/60">Peran</div>
            <div className="font-medium">{roles.length ? roles.join(', ') : '-'}</div>
          </div>
        </div>
      </div>
      <p className="text-sm text-foreground/60">Informasi lain akan segera tersedia.</p>
    </div>
  );
}

