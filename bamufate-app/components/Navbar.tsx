"use client";

import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const [lang, setLang] = useState<"rw" | "en">("rw");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="font-bold text-xl text-[#1A3C6E] tracking-tight">
          BAMUFATE
        </Link>

        {/* Desktop links */}
        <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link href="/feed" className="hover:text-[#1A3C6E] transition">
            {lang === "rw" ? "Amakuru rusange" : "Public Feed"}
          </Link>
          <Link href="/report" className="hover:text-[#1A3C6E] transition">
            {lang === "rw" ? "Tanga raporo" : "Report"}
          </Link>

          {/* Language toggle */}
          <button
            onClick={() => setLang(lang === "rw" ? "en" : "rw")}
            className="flex items-center gap-1 bg-blue-50 text-[#1A3C6E] border border-blue-200 px-3 py-1.5 rounded-full text-xs font-semibold hover:bg-blue-100 transition"
          >
            🌐 {lang === "rw" ? "English" : "Kinyarwanda"}
          </button>

          <Link
            href="/report"
            className="bg-red-600 text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-red-700 transition"
          >
            {lang === "rw" ? "Tanga raporo" : "Report Scammer"}
          </Link>
        </div>

        {/* Mobile menu button */}
        <button className="sm:hidden text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="sm:hidden bg-white border-t border-gray-100 px-4 py-4 flex flex-col gap-3 text-sm font-medium text-gray-700">
          <Link href="/feed" onClick={() => setMenuOpen(false)}>
            {lang === "rw" ? "Amakuru rusange" : "Public Feed"}
          </Link>
          <Link href="/report" onClick={() => setMenuOpen(false)}>
            {lang === "rw" ? "Tanga raporo" : "Report a Scammer"}
          </Link>
          <button
            onClick={() => setLang(lang === "rw" ? "en" : "rw")}
            className="text-left text-[#1A3C6E] font-semibold"
          >
            🌐 {lang === "rw" ? "Switch to English" : "Hindura Kinyarwanda"}
          </button>
        </div>
      )}
    </nav>
  );
}
