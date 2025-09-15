"use client";
export default function LogoutButton() {
  async function onClick() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }
  return (
    <button onClick={onClick} className="mt-4 text-sm/6 text-foreground/70 hover:underline">
      Keluar
    </button>
  );
}

