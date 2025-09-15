"use client";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";

type MenuItem = {
  id: string;
  nama: string;
  path: string;
  ikon: string | null;
  parent_id: string | null;
  urutan_tampil: number;
  aktif: boolean;
};

function Icon({ name, className }: { name?: string | null; className?: string }) {
  const cn = className || "h-5 w-5";
  switch ((name || "").toLowerCase()) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className={cn} aria-hidden>
          <path fill="currentColor" d="M12 3 3 10h3v11h6V15h0h0h0 0 0 0 0 0 0 0 0v6h6V10h3L12 3z" />
        </svg>
      );
    case "inbox":
      return (
        <svg viewBox="0 0 24 24" className={cn} aria-hidden>
          <path fill="currentColor" d="M4 4h16l-2 10h-4l-2 3-2-3H6L4 4zm2 2 1.2 6H10l2 3 2-3h2.8L18 6H6z" />
        </svg>
      );
    case "megaphone":
      return (
        <svg viewBox="0 0 24 24" className={cn} aria-hidden>
          <path fill="currentColor" d="M3 10v4h3l5 3V7l-5 3H3zm13-3v10a5 5 0 0 0 0-10z" />
        </svg>
      );
    case "list-bullet":
      return (
        <svg viewBox="0 0 24 24" className={cn} aria-hidden>
          <path fill="currentColor" d="M8 6h13v2H8V6zm0 5h13v2H8v-2zm0 5h13v2H8v-2zM3 6h3v2H3V6zm0 5h3v2H3v-2zm0 5h3v2H3v-2z" />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 24 24" className={cn} aria-hidden>
          <path fill="currentColor" d="M7 2h2v2h6V2h2v2h3v18H4V4h3V2zm13 8H4v10h16V10zM6 6v2h12V6H6z" />
        </svg>
      );
    case "phone":
      return (
        <svg viewBox="0 0 24 24" className={cn} aria-hidden>
          <path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.8-.4 1.2-.2 1 .4 2 .6 3.1.6.6 0 1 .4 1 .9V20c0 .6-.4 1-1 1C10.3 21 3 13.7 3 4c0-.6.4-1 1-1h3.5c.5 0 .9.4.9 1 0 1.1.2 2.1.6 3.1.1.4 0 .9-.3 1.2l-2.1 2.5z" />
        </svg>
      );
    case "bars-3":
      return (
        <svg viewBox="0 0 24 24" className={cn} aria-hidden>
          <path fill="currentColor" d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24" className={cn} aria-hidden>
          <path fill="currentColor" d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-7 9a7 7 0 0 1 14 0H5zm15-12a3 3 0 1 1-3-3 3 3 0 0 1 3 3zm-1.5 5.6A6 6 0 0 1 22 21h-2a7.94 7.94 0 0 0-2.5-5.4z" />
        </svg>
      );
    default:
      return <span className={cn}>•</span>;
  }
}

export default function AdminSidebar({ items }: { items: MenuItem[] }) {
  const pathname = usePathname();
  return (
    <aside className="relative border-r border-foreground/10 bg-gradient-to-b from-foreground/5 to-transparent">
      <div className="p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-gradient-to-tr from-cyan-400 to-emerald-300" />
          <div className="font-extrabold text-lg">E‑Makam</div>
        </div>
        <nav className="mt-6 flex flex-col gap-1 text-sm/6">
          {items
            .filter((m) => m.aktif)
            .sort((a, b) => a.urutan_tampil - b.urutan_tampil)
            .map((m) => {
              const active = pathname === m.path;
              return (
                <a
                  key={m.id}
                  href={m.path}
                  className={`group inline-flex items-center gap-3 rounded-md px-3 py-2 transition-colors ${
                    active
                      ? "bg-foreground/10 text-foreground"
                      : "hover:bg-foreground/5 text-foreground/80"
                  }`}
                >
                  <Icon name={m.ikon || undefined} className="h-5 w-5 text-foreground/70 group-hover:text-foreground" />
                  <span>{m.nama}</span>
                </a>
              );
            })}
        </nav>
        <div className="mt-8 pt-4 border-t border-foreground/10">
          <LogoutButton />
        </div>
      </div>
    </aside>
  );
}

