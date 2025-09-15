"use client";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (res.ok) {
      const next = new URLSearchParams(window.location.search).get("next") || "/admin";
      window.location.href = next;
    } else {
      const data = await res.json().catch(() => ({}));
      setMsg(data.error || "Gagal login");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-xl border border-foreground/10 p-6 space-y-3">
        <h1 className="text-xl font-bold">Masuk Admin</h1>
        {msg ? <div className="text-rose-600 text-sm">{msg}</div> : null}
        <input className="w-full rounded border border-foreground/15 px-3 py-2" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
        <input className="w-full rounded border border-foreground/15 px-3 py-2" type="password" placeholder="Kata sandi" value={password} onChange={(e)=>setPassword(e.target.value)} />
        <button className="w-full rounded bg-cyan-600 text-white px-4 py-2">Masuk</button>
      </form>
    </div>
  );
}

