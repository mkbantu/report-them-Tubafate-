import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function HomePage() {
  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="bg-[#1A3C6E] text-white py-20 px-6 text-center">
        <h1 className="text-5xl font-bold mb-4 tracking-tight">BAMUFATE</h1>
        <p className="text-blue-200 text-lg mb-2 font-medium">Witonde — Be Careful</p>
        <p className="text-blue-100 max-w-xl mx-auto mb-8 text-base">
          Tanga raporo y&apos;umunyerere kugirango urinde abandi mu Rwanda.
          <br />
          <span className="text-blue-300">Report a scammer to protect others in Rwanda.</span>
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/report" className="bg-red-600 hover:bg-red-700 text-white font-semibold px-8 py-3 rounded-lg transition">
            Tanga raporo / Report a Scammer
          </Link>
          <Link href="/feed" className="bg-white text-[#1A3C6E] hover:bg-blue-50 font-semibold px-8 py-3 rounded-lg transition">
            Reba amakuru / View Feed
          </Link>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-blue-50 border-y border-blue-100 py-6 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-4 text-center">
          {[
            { num: "0", en: "Verified Reports", rw: "Raporo zemejwe" },
            { num: "0", en: "Scammers Reported", rw: "Abanyerere bavuzwe" },
            { num: "5", en: "Provinces Covered", rw: "Intara zirinzwe" },
          ].map(({ num, en, rw }) => (
            <div key={en}>
              <p className="text-3xl font-bold text-[#1A3C6E]">{num}</p>
              <p className="text-sm text-gray-500">{en} / {rw}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-[#1A3C6E] mb-2 text-center">
          Uko bikorwa / How It Works
        </h2>
        <p className="text-center text-gray-500 mb-10 text-sm">
          Intera 4 gusa — Just 4 steps
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { step: "1", en: "Submit your story", rw: "Tanga inkuru yawe", icon: "📝", color: "bg-blue-100 text-blue-800" },
            { step: "2", en: "Auto safety check", rw: "Kugenzurwa bwite", icon: "🔍", color: "bg-yellow-100 text-yellow-800" },
            { step: "3", en: "Moderator reviews", rw: "Umugenzuzi asubiraho", icon: "✅", color: "bg-green-100 text-green-800" },
            { step: "4", en: "Post goes live", rw: "Amakuru aragaragara", icon: "📢", color: "bg-purple-100 text-purple-800" },
          ].map(({ step, en, rw, icon, color }) => (
            <div key={step} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center">
              <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-lg font-bold mb-3 ${color}`}>
                {step}
              </div>
              <div className="text-2xl mb-2">{icon}</div>
              <p className="font-semibold text-gray-800 text-sm">{en}</p>
              <p className="text-gray-400 text-xs mt-1">{rw}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy note */}
      <section className="bg-[#1A3C6E] text-white py-10 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="text-3xl mb-3">🔒</div>
          <h3 className="text-xl font-bold mb-2">Ubwirasi bwawe bwarinzwe — Your identity is protected</h3>
          <p className="text-blue-200 text-sm">
            The scammer will never know who reported them. Anonymous reporting is fully supported.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 text-center py-6 text-sm mt-auto">
        <p className="font-semibold text-white mb-1">BAMUFATE</p>
        <p>Witonde — Protecting Rwanda from scammers, one report at a time.</p>
        <p className="mt-2 text-xs">© 2026 Bamufate · bamufate.rw</p>
      </footer>
    </>
  );
}
