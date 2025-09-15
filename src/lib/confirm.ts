"use client";

type SwalModule = typeof import("sweetalert2");

async function getSwal(): Promise<SwalModule> {
  const mod = await import("sweetalert2");
  const d = (mod as { default?: unknown }).default as SwalModule | undefined;
  return (d ?? (mod as SwalModule));
}

function baseOptions() {
  return {
    customClass: {
      popup: "rounded-2xl border border-foreground/10 bg-background",
      confirmButton: "rounded-md",
      cancelButton: "rounded-md",
    },
  } as const;
}

export async function confirmAction(message: string, confirmText = "Ya", cancelText = "Batal"): Promise<boolean> {
  const Swal = await getSwal();
  const res = await Swal.fire({
    ...baseOptions(),
    title: "Konfirmasi",
    text: message,
    icon: "question",
    backdrop: `rgba(0,0,0,.35)`,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    focusCancel: true,
    confirmButtonColor: "#0ea5e9",
    cancelButtonColor: "#6b7280",
  });
  return res.isConfirmed === true;
}

export async function confirmDelete(message = "Yakin ingin menghapus data ini?"): Promise<boolean> {
  const Swal = await getSwal();
  const res = await Swal.fire({
    ...baseOptions(),
    title: "Konfirmasi Hapus",
    text: message,
    icon: "warning",
    backdrop: `rgba(0,0,0,.35)`,
    showCancelButton: true,
    confirmButtonText: "Hapus",
    cancelButtonText: "Batal",
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6b7280",
  });
  return res.isConfirmed === true;
}

export async function alertSuccess(message = "Berhasil") {
  const Swal = await getSwal();
  return Swal.fire({
    ...baseOptions(),
    icon: "success",
    title: message,
    timer: 1600,
    showConfirmButton: false,
    toast: true,
    position: "top-end",
    backdrop: false,
  });
}

export async function alertError(message = "Terjadi kesalahan") {
  const Swal = await getSwal();
  return Swal.fire({
    ...baseOptions(),
    icon: "error",
    title: message,
    timer: 2000,
    showConfirmButton: false,
    toast: true,
    position: "top-end",
    backdrop: false,
  });
}
