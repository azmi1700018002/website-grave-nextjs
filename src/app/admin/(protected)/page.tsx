import { fetchApi } from "@/lib/api";

export default async function AdminHome() {
  type Pendaftaran = { id: string; nama_meninggal: string; tanggal_meninggal: string; ahli_waris_nama: string; status: string };
  const all = await fetchApi<Pendaftaran[]>("/api/admin/pendaftaran");
  const items = all.slice(0, 5);
  const total = all.length;
  const menunggu = all.filter((i) => i.status === "diajukan" || i.status === "ditinjau").length;
  const disetujui = all.filter((i) => i.status === "disetujui").length;
  const ditolak = all.filter((i) => i.status === "ditolak").length;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dasbor</h1>
      <div className="grid md:grid-cols-4 gap-4">
        <StatCard title="Total Pendaftaran" value={total} gradient="from-cyan-400 to-emerald-300" />
        <StatCard title="Menunggu" value={menunggu} gradient="from-amber-300 to-orange-400" />
        <StatCard title="Disetujui" value={disetujui} gradient="from-emerald-300 to-teal-400" />
        <StatCard title="Ditolak" value={ditolak} gradient="from-rose-300 to-pink-400" />
      </div>
      <div>
        <h2 className="font-semibold mb-3">Terbaru</h2>
        <div className="rounded-lg border border-foreground/10 overflow-hidden">
          <table className="w-full text-sm/6">
            <thead className="bg-foreground/5">
              <tr>
                <th className="text-left p-3">Nama</th>
                <th className="text-left p-3">Tanggal</th>
                <th className="text-left p-3">Ahli Waris</th>
                <th className="text-left p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id} className="border-t border-foreground/10">
                  <td className="p-3">{i.nama_meninggal}</td>
                  <td className="p-3">{i.tanggal_meninggal}</td>
                  <td className="p-3">{i.ahli_waris_nama}</td>
                  <td className="p-3"><span className="rounded bg-foreground/10 px-2 py-1">{i.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, gradient }: { title: string; value: number; gradient: string }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-foreground/10 p-4">
      <div className={`pointer-events-none absolute -inset-1 opacity-20 blur-xl bg-gradient-to-tr ${gradient}`} />
      <div className="relative">
        <div className="text-sm/6 text-foreground/60">{title}</div>
        <div className="mt-2 text-3xl font-extrabold tracking-tight">{value}</div>
      </div>
    </div>
  );
}
