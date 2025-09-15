"use client";
import { useState } from "react";
import { confirmAction, alertSuccess, alertError } from "@/lib/confirm";

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="text-sm/6 font-medium text-foreground/80">
      {children}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-md border border-foreground/15 bg-background px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50 ${props.className ?? ""}`}
    />
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-md border border-foreground/15 bg-background px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50 ${props.className ?? ""}`}
    />
  );
}

function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-md bg-cyan-600 px-4 py-2 text-white shadow hover:bg-cyan-500 transition-colors disabled:opacity-60 ${props.className ?? ""}`}
    />
  );
}

function SectionWrapper({ children }: { children: React.ReactNode }) {
  return (
    <section id="formulir" className="w-full py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">{children}</div>
    </section>
  );
}

export default function FormulirPendaftaran() {
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    const obj: Record<string, string> = {};
    Object.entries(payload).forEach(([k, v]) => { obj[k] = String(v ?? ""); });
    // Validasi client-side
    const required = ["nama_meninggal","tanggal_meninggal","ahli_waris_nama","ahli_waris_alamat","ahli_waris_hp","nomor_makam"];
    const missing = required.filter((k) => !obj[k] || obj[k].trim() === "");
    if (missing.length) {
      const err = `Field wajib: ${missing.join(", ")}`;
      setMsg(err);
      alertError(err);
      return;
    }
    // Nomor HP: hanya digit 12-13
    const digits = (obj.ahli_waris_hp || "").replace(/\D+/g, "");
    if (digits.length < 12 || digits.length > 13) {
      const err = "Nomor HP harus 12-13 digit angka";
      setMsg(err);
      alertError(err);
      return;
    }
    obj.ahli_waris_hp = digits;
    const agreed = await confirmAction(
      "Saya mengisi data ini dengan sebenar-benarnya, Apabila dikemudian hari ditemukan data yang tidak sesuai, Saya ahli waris bersedia mempertanggungjawabkan",
      "Saya Setuju & Kirim",
      "Batal"
    );
    if (!agreed) return;
    setLoading(true);
    const res = await fetch("/api/pendaftaran", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj),
    });
    setLoading(false);
    if (res.ok) {
      setMsg("Pengajuan berhasil dikirim. Petugas akan meninjau.");
      alertSuccess("Pengajuan berhasil dikirim");
      const form = document.querySelector<HTMLFormElement>("#form-pendaftaran");
      form?.reset();
    } else {
      const data = await res.json().catch(() => ({}));
      const err = data.error || "Gagal mengirim pengajuan";
      setMsg(err);
      alertError(err);
    }
  }

  return (
    <SectionWrapper>
      <div className="mb-8 sm:mb-12">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
          Formulir Pendaftaran Makam
        </h2>
        <p className="mt-2 text-sm/6 sm:text-base/7 text-foreground/70">
          Isi data di bawah ini dengan benar. Petugas akan meninjau pengajuan Anda.
        </p>
      </div>
      <form id="form-pendaftaran" onSubmit={onSubmit} className="grid gap-4 sm:gap-5">
        {msg ? <div className="rounded border px-3 py-2 text-sm/6 border-foreground/15">{msg}</div> : null}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="nama_meninggal">Nama Meninggal Dunia</Label>
            <Input id="nama_meninggal" name="nama_meninggal" required placeholder="Nama lengkap" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tanggal_meninggal">Tanggal Meninggal Dunia</Label>
            <Input id="tanggal_meninggal" name="tanggal_meninggal" type="date" required />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ahli_waris_nama">Nama Ahli Waris</Label>
          <Input id="ahli_waris_nama" name="ahli_waris_nama" required placeholder="Nama ahli waris" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ahli_waris_alamat">Alamat Ahli Waris</Label>
          <Textarea id="ahli_waris_alamat" name="ahli_waris_alamat" required placeholder="Alamat lengkap" rows={3} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="ahli_waris_hp">Nomor HP Ahli Waris</Label>
            <Input
              id="ahli_waris_hp"
              name="ahli_waris_hp"
              required
              placeholder="08xxxxxxxxxx"
              type="tel"
              inputMode="numeric"
              pattern="^[0-9]{12,13}$"
              maxLength={13}
              title="Harus 12-13 digit angka"
              onInput={(e) => {
                const t = e.currentTarget;
                t.value = t.value.replace(/\D+/g, "").slice(0, 13);
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nomor_makam">Nomor Makam</Label>
            <Input id="nomor_makam" name="nomor_makam" required placeholder="Mis. A-01" />
          </div>
        </div>
        <div className="pt-2">
          <Button type="submit" disabled={loading}>{loading ? "Mengirim..." : "Kirim Pengajuan"}</Button>
        </div>
      </form>

    </SectionWrapper>
  );
}
