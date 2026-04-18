import Navbar from "@/components/Navbar";
import Link from "next/link";

// Placeholder — will connect to DB after migration
const PLACEHOLDER_POSTS = [
  {
    id: "1",
    titleRw: "Umunyerere akoresha WhatsApp asaba amafaranga",
    titleEn: "Scammer using WhatsApp asking for money",
    scammerName: "Jean K.",
    platform: "WhatsApp",
    scamType: "financial_fraud",
    location: "Kigali",
    riskLevel: "high",
    testimonyCount: 3,
    contactInfo: "+250 7XX XXX XXX",
    publishedAt: "2026-04-15",
  },
];

const riskColors: Record<string, string> = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-orange-100 text-orange-800",
  critical: "bg-red-100 text-red-800",
};

const scamLabels: Record<string, string> = {
  financial_fraud: "Uburiganya bw'amafaranga / Financial Fraud",
  romance: "Uburiganya bw'urukundo / Romance Scam",
  fake_job: "Akazi k'ikinyoma / Fake Job",
  fake_business: "Ubucuruzi bw'ikinyoma / Fake Business",
  impersonation: "Kwiyita undi / Impersonation",
  other: "Ibindi / Other",
};

export default function FeedPage() {
  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#1A3C6E]">Amakuru rusange</h1>
            <p className="text-gray-500 text-sm">Public Feed — Verified scammer reports</p>
          </div>
          <Link href="/report" className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition">
            + Tanga raporo
          </Link>
        </div>

        {/* Filter bar */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-wrap gap-3">
          <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-600 bg-gray-50">
            <option value="">Platform yose / All Platforms</option>
            <option>WhatsApp</option>
            <option>Facebook</option>
            <option>Instagram</option>
            <option>X</option>
            <option>TikTok</option>
            <option>Phone</option>
          </select>
          <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-600 bg-gray-50">
            <option value="">Ubwoko bwose / All Scam Types</option>
            <option value="financial_fraud">Financial Fraud</option>
            <option value="romance">Romance Scam</option>
            <option value="fake_job">Fake Job</option>
            <option value="impersonation">Impersonation</option>
          </select>
          <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-600 bg-gray-50">
            <option value="">Intara zose / All Provinces</option>
            <option>Kigali</option>
            <option>Northern</option>
            <option>Southern</option>
            <option>Eastern</option>
            <option>Western</option>
          </select>
          <input
            type="text"
            placeholder="Shakisha izina... / Search name..."
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 flex-1 min-w-[150px]"
          />
        </div>

        {/* Posts */}
        <div className="space-y-4">
          {PLACEHOLDER_POSTS.map((post) => (
            <div key={post.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition">
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h2 className="font-bold text-gray-900 text-base">{post.titleRw}</h2>
                  <p className="text-gray-400 text-xs mt-0.5">{post.titleEn}</p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${riskColors[post.riskLevel]}`}>
                  {post.riskLevel.toUpperCase()}
                </span>
              </div>

              {/* Info chips */}
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full font-medium">
                  {post.platform}
                </span>
                <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full">
                  {scamLabels[post.scamType]}
                </span>
                <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full">
                  📍 {post.location}
                </span>
              </div>

              {/* Contact */}
              <p className="text-xs text-gray-500 mb-3">
                📞 {post.contactInfo}
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-100 pt-3">
                <span>👥 {post.testimonyCount} abantu bavuga ibimwe / people report same scammer</span>
                <span>{post.publishedAt}</span>
              </div>
            </div>
          ))}
        </div>

        {PLACEHOLDER_POSTS.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-3">📭</p>
            <p>Nta makuru abonetse — No reports yet</p>
          </div>
        )}
      </main>
    </>
  );
}
