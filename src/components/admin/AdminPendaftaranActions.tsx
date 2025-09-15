"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { alertSuccess, alertError, confirmAction } from "@/lib/confirm";

export default function AdminPendaftaranActions({ id, status, canEdit }: { id: string; status?: string; canEdit?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [fading, setFading] = useState(false);
  if (canEdit === false) return null;
  if (done || status === 'disetujui' || status === 'dibatalkan') return null;

  async function viewRejectReason() {
    try {
      const res = await fetch(`/api/admin/pendaftaran/${id}`);
      if (!res.ok) { const d = await res.json().catch(()=>({})); await alertError(d.error || 'Gagal memuat alasan'); return; }
      const data = await res.json();
      const note = (data.catatan || '').toString().trim();
      const SwalMod = await import("sweetalert2");
      const Swal: any = (SwalMod as any).default ?? SwalMod;
      await Swal.fire({
        title: 'Alasan Penolakan',
        html: `<div class="text-left text-sm"><pre class="whitespace-pre-wrap">${(note || 'Tidak ada catatan').replaceAll('<','&lt;')}</pre></div>`,
        confirmButtonText: 'Tutup',
        customClass: {
          popup: "rounded-2xl border border-foreground/10 bg-background",
          confirmButton: "rounded-md bg-foreground/20 text-foreground px-4 py-2",
          title: "text-left",
        },
      });
    } catch {
      await alertError('Terjadi kesalahan');
    }
  }
  async function approveWithPreview() {
    try {
      const detailRes = await fetch(`/api/admin/pendaftaran/${id}`);
      if (!detailRes.ok) {
        const d = await detailRes.json().catch(() => ({}));
        await alertError(d.error || "Gagal memuat data");
        return;
      }
      const data = await detailRes.json();

      const SwalMod = await import("sweetalert2");
      const Swal: any = (SwalMod as any).default ?? SwalMod;

      const { value: formValues, isConfirmed } = await Swal.fire({
        title: "Setujui Pendaftaran",
        width: 700,
        html: `
          <div class="text-left">
            <div class="mb-4">
              <div class="text-sm text-foreground/70">Periksa dan lengkapi data sebelum menyetujui.</div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label class="block">
                <div class="text-xs text-foreground/70 mb-1">Nama Meninggal</div>
                <input id="f_nama_meninggal" class="w-full rounded-md border border-foreground/20 bg-background px-3 py-2" value="${(data.nama_meninggal ?? "").toString().replaceAll('"','&quot;')}" />
              </label>
              <label class="block">
                <div class="text-xs text-foreground/70 mb-1">Tanggal Meninggal</div>
                <input id="f_tanggal_meninggal" type="date" class="w-full rounded-md border border-foreground/20 bg-background px-3 py-2" value="${data.tanggal_meninggal ?? ""}" />
              </label>
              <label class="block">
                <div class="text-xs text-foreground/70 mb-1">Nama Ahli Waris</div>
                <input id="f_ahli_waris_nama" class="w-full rounded-md border border-foreground/20 bg-background px-3 py-2" value="${(data.ahli_waris_nama ?? "").toString().replaceAll('"','&quot;')}" />
              </label>
              <label class="block">
                <div class="text-xs text-foreground/70 mb-1">No. HP Ahli Waris</div>
                <input id="f_ahli_waris_hp" class="w-full rounded-md border border-foreground/20 bg-background px-3 py-2" value="${(data.ahli_waris_hp ?? "").toString().replaceAll('"','&quot;')}" />
              </label>
              <label class="sm:col-span-2 block">
                <div class="text-xs text-foreground/70 mb-1">Alamat Ahli Waris</div>
                <textarea id="f_ahli_waris_alamat" class="w-full rounded-md border border-foreground/20 bg-background px-3 py-2 min-h-[80px]">${(data.ahli_waris_alamat ?? "").toString().replaceAll('<','&lt;')}</textarea>
              </label>
              <label class="sm:col-span-2 block">
                <div class="text-xs text-foreground/70 mb-1">Nomor Makam (opsional)</div>
                <input id="f_nomor_makam" class="w-full rounded-md border border-foreground/20 bg-background px-3 py-2" value="${(data.nomor_makam ?? "").toString().replaceAll('"','&quot;')}" />
              </label>
              <label class="sm:col-span-2 block">
                <div class="text-xs text-foreground/70 mb-1">Catatan Persetujuan (opsional)</div>
                <textarea id="f_catatan" class="w-full rounded-md border border-foreground/20 bg-background px-3 py-2 min-h-[80px]">${(data.catatan ?? "").toString().replaceAll('<','&lt;')}</textarea>
              </label>
            </div>
            <div class="sm:col-span-2 flex items-start gap-2 mt-2 rounded-md border border-foreground/10 bg-foreground/[.04] p-3">
              <input type="checkbox" id="f_ack" class="mt-0.5 h-4 w-4 rounded border-foreground/30" />
              <div class="text-xs text-foreground/70">Pastikan sudah membayar administrasi, jika sudah anda dapat melakukan persetujuan</div>
            </div>
          </div>
        `,
        showCancelButton: true,
        confirmButtonText: "Simpan & Setujui",
        cancelButtonText: "Batal",
        focusConfirm: false,
        allowOutsideClick: false,
        customClass: {
          popup: "rounded-2xl border border-foreground/10 bg-background",
          confirmButton: "rounded-md bg-emerald-600 text-white px-4 py-2",
          cancelButton: "rounded-md bg-foreground/10 text-foreground px-4 py-2",
          title: "text-left",
        },
        preConfirm: () => {
          const agree = (document.querySelector('#f_ack') as HTMLInputElement | null)?.checked === true;
          if (!agree) { (Swal as any).showValidationMessage('Harap centang konfirmasi pembayaran administrasi.'); return false as any; }
          const $ = (sel: string) => (document.querySelector(sel) as HTMLInputElement | HTMLTextAreaElement | null)?.value ?? "";
          const payload = {
            nama_meninggal: $("#f_nama_meninggal").trim(),
            tanggal_meninggal: $("#f_tanggal_meninggal").trim(),
            ahli_waris_nama: $("#f_ahli_waris_nama").trim(),
            ahli_waris_alamat: $("#f_ahli_waris_alamat").trim(),
            ahli_waris_hp: $("#f_ahli_waris_hp").trim(),
            nomor_makam: $("#f_nomor_makam").trim() || null,
            catatan: $("#f_catatan").trim() || null,
          } as any;
          if (!payload.nama_meninggal) { Swal.showValidationMessage("Nama meninggal wajib diisi"); return false as any; }
          if (!payload.tanggal_meninggal) { Swal.showValidationMessage("Tanggal meninggal wajib diisi"); return false as any; }
          if (!payload.ahli_waris_nama) { Swal.showValidationMessage("Nama ahli waris wajib diisi"); return false as any; }
          if (!payload.ahli_waris_hp) { Swal.showValidationMessage("No HP ahli waris wajib diisi"); return false as any; }
          return payload;
        },
      });

      if (!isConfirmed) return;

      setPending(true);
      const updateRes = await fetch(`/api/admin/pendaftaran/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formValues),
      });
      if (!updateRes.ok) {
        const d = await updateRes.json().catch(() => ({}));
        await alertError(d.error || "Gagal menyimpan perubahan");
        setPending(false);
        return;
      }

      const statusRes = await fetch(`/api/admin/pendaftaran/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "disetujui" }),
      });
      if (!statusRes.ok) {
        const d = await statusRes.json().catch(() => ({}));
        await alertError(d.error || "Gagal menyetujui pendaftaran");
        setPending(false);
        return;
      }

      await alertSuccess("Pendaftaran disetujui");
      setPending(false);
      setFading(true);
      setTimeout(() => { setDone(true); router.refresh(); }, 220);
    } catch {
      await alertError("Terjadi kesalahan");
      setPending(false);
    }
  }

  async function reject() {
    try {
      const SwalMod = await import("sweetalert2");
      const Swal: any = (SwalMod as any).default ?? SwalMod;
      const { value: notes, isConfirmed } = await Swal.fire({
        title: "Tolak Pendaftaran",
        width: 600,
        html: `
          <div class="text-left">
            <div class="text-sm text-foreground/70 mb-2">Opsional: berikan alasan/ catatan penolakan.</div>
            <textarea id="f_reject_note" class="w-full rounded-md border border-foreground/20 bg-background px-3 py-2 min-h-[100px]"></textarea>
          </div>
        `,
        showCancelButton: true,
        confirmButtonText: "Tolak",
        cancelButtonText: "Batal",
        focusConfirm: false,
        customClass: {
          popup: "rounded-2xl border border-foreground/10 bg-background",
          confirmButton: "rounded-md bg-rose-600 text-white px-4 py-2",
          cancelButton: "rounded-md bg-foreground/10 text-foreground px-4 py-2",
          title: "text-left",
        },
        preConfirm: () => {
          const val = (document.querySelector('#f_reject_note') as HTMLTextAreaElement | null)?.value?.trim() || '';
          return val;
        }
      });
      if (!isConfirmed) return;
      if (notes) {
        const up = await fetch(`/api/admin/pendaftaran/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ catatan: notes }),
        });
        if (!up.ok) {
          const d = await up.json().catch(() => ({}));
          await alertError(d.error || 'Gagal menyimpan catatan');
          return;
        }
      }
      setPending(true);
      const res = await fetch(`/api/admin/pendaftaran/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ditolak" }),
      });
      if (res.ok) {
        alertSuccess('Status diperbarui');
        setPending(false);
        setFading(true);
        setTimeout(() => { setDone(true); router.refresh(); }, 220);
      } else { 
        const d=await res.json().catch(()=>({})); 
        alertError(d.error||'Gagal memperbarui'); 
        setPending(false);
      }
    } catch {
      await alertError('Terjadi kesalahan');
      setPending(false);
    }
  }
  if (status === 'ditolak') {
    return (
      <span className={`inline-flex items-center gap-2 transition-all duration-200 ${fading ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'}`}>
        <button
          onClick={viewRejectReason}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500/50 bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-5.25a.75.75 0 011.5 0v1.5a.75.75 0 01-1.5 0v-1.5zM10 6.5a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" /></svg>
          Alasan Tolak
        </button>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 transition-all duration-200 ${fading ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'}`}>
        <button
          onClick={approveWithPreview}
          disabled={pending}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 bg-gradient-to-r ${pending ? 'from-emerald-400 to-teal-400 opacity-60 cursor-not-allowed' : 'from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5"><path fillRule="evenodd" d="M16.704 4.153a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 01-1.06 0l-3-3a.75.75 0 111.06-1.06l2.47 2.47 6.97-6.97a.75.75 0 011.06 0z" clipRule="evenodd" /></svg>
          Setujui
        </button>
        <button
          onClick={reject}
          disabled={pending}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500/50 bg-gradient-to-r ${pending ? 'from-rose-400 to-pink-400 opacity-60 cursor-not-allowed' : 'from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm2.28-10.28a.75.75 0 00-1.06-1.06L10 7.94 8.78 6.72a.75.75 0 10-1.06 1.06L8.94 9l-1.22 1.22a.75.75 0 101.06 1.06L10 10.06l1.22 1.22a.75.75 0 101.06-1.06L11.06 9l1.22-1.22z" clipRule="evenodd" /></svg>
          Tolak
        </button>
      
    </span>
  );
}
