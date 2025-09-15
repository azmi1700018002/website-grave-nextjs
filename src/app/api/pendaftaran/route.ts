import { NextRequest, NextResponse } from "next/server";
import { buatPendaftaran } from "@/lib/repo";

export async function POST(req: NextRequest) {
  const data = await req.json().catch(() => ({}));
  const required = ["nama_meninggal", "tanggal_meninggal", "ahli_waris_nama", "ahli_waris_alamat", "ahli_waris_hp", "nomor_makam"];
  const missing = required.filter((k) => !data[k] || String(data[k]).trim() === "");
  if (missing.length) return NextResponse.json({ error: `Field wajib: ${missing.join(", ")}` }, { status: 400 });
  const hpDigits = String(data.ahli_waris_hp || "").replace(/\D+/g, "");
  if (hpDigits.length < 12 || hpDigits.length > 13) {
    return NextResponse.json({ error: "Nomor HP harus 12-13 digit angka" }, { status: 400 });
  }
  const res = await buatPendaftaran({
    nama_meninggal: String(data.nama_meninggal).trim(),
    tanggal_meninggal: String(data.tanggal_meninggal).trim(),
    ahli_waris_nama: String(data.ahli_waris_nama).trim(),
    ahli_waris_alamat: String(data.ahli_waris_alamat).trim(),
    ahli_waris_hp: hpDigits,
    nomor_makam: String(data.nomor_makam).trim(),
  });
  return NextResponse.json(res);
}
