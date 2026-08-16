"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { IconLogo, IconLogout, IconPlus } from "./icons";

export default function Nav() {
  const { data: session } = useSession();
  const pathname = usePathname();

  const linkClass = (href: string) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      pathname === href
        ? "bg-sky-50 text-sky-700"
        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
    }`;

  const initials = (session?.user?.name || session?.user?.email || "?")
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-blue-700 text-white shadow-sm shadow-sky-900/20">
              <IconLogo className="h-4.5 w-4.5" />
            </span>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              Project Vault
            </span>
          </Link>
          <nav className="hidden gap-1 sm:flex">
            <Link href="/dashboard" className={linkClass("/dashboard")}>
              Projects
            </Link>
            {session?.user?.role === "admin" && (
              <Link href="/admin/users" className={linkClass("/admin/users")}>
                Team
              </Link>
            )}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/new"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-b from-sky-600 to-sky-700 px-3 py-1.5 text-sm font-medium text-white shadow-sm shadow-sky-900/20 transition hover:from-sky-500 hover:to-sky-600"
          >
            <IconPlus className="h-4 w-4" />
            <span className="hidden sm:inline">Add project</span>
          </Link>
          <div className="hidden items-center gap-2 sm:flex">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
              {initials}
            </span>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            title="Sign out"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-700"
          >
            <IconLogout className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
