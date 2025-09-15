"use client";

export default function AdminPerPageSelect({ status = "", q = "", limit = 20 }: { status?: string; q?: string; limit?: number }) {
  return (
    <form method="get" className="flex items-center gap-2">
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="q" value={q} />
      <input type="hidden" name="page" value={1} />
      <label className="text-foreground/60">Per halaman</label>
      <select
        name="limit"
        defaultValue={String(limit)}
        className="rounded-md border border-foreground/20 bg-background px-2 py-1"
        onChange={(e) => (e.currentTarget.form as HTMLFormElement | null)?.requestSubmit?.()}
      >
        {[10, 20, 50].map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </form>
  );
}

