"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const links = [
  { href: "/admin",             label: "Dashboard",   icon: "📊" },
  { href: "/admin/submissions", label: "Submissions", icon: "📥" },
  { href: "/admin/posts",       label: "Posts",       icon: "📋" },
  { href: "/admin/scammers",    label: "Scammers",    icon: "🎯" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="bg-[#1A3C6E] text-white h-full min-h-screen w-56 flex flex-col py-6 px-4 fixed top-0 left-0 z-40">
      <div className="mb-8">
        <p className="text-xs text-blue-300 font-semibold uppercase tracking-wider mb-1">Bamufate</p>
        <p className="text-lg font-bold">Admin Panel</p>
      </div>
      <div className="flex-1 space-y-1">
        {links.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                active ? "bg-white/20 text-white" : "text-blue-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span>{icon}</span>{label}
            </Link>
          );
        })}
      </div>
      <div className="border-t border-white/20 pt-4">
        <Link href="/" className="flex items-center gap-3 px-3 py-2 text-blue-200 hover:text-white text-sm transition">
          🌐 View Site
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="flex items-center gap-3 px-3 py-2 text-blue-200 hover:text-white text-sm transition w-full text-left"
        >
          🚪 Sign Out
        </button>
      </div>
    </nav>
  );
}
