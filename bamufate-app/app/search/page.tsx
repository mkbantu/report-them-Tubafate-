import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import RiskBadge from "@/components/RiskBadge";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import type { RiskLevel } from "@/lib/riskScore";

export default async function SearchPage({ searchParams }: { searchParams: Record<string, string> }) {
  const q = (searchParams.q || "").trim();

  let posts: any[] = [];
  let scammers: any[] = [];

  if (q) {
    try {
      [posts, scammers] = await Promise.all([
        prisma.post.findMany({
          where: {
            status: "published",
            OR: [
              { titleRw:    { contains: q, mode: "insensitive" } },
              { titleEn:    { contains: q, mode: "insensitive" } },
              { contactInfo:{ contains: q, mode: "insensitive" } },
              { summaryRw:  { contains: q, mode: "insensitive" } },
            ],
          },
          orderBy: { publishedAt: "desc" },
          take: 20,
        }),
        prisma.scammer.findMany({
          where: {
            OR: [
              { canonicalName: { contains: q, mode: "insensitive" } },
              { knownAliases:  { has: q } },
              { knownContacts: { has: q } },
            ],
          },
          take: 10,
        }),
      ]);
    } catch { /* db not ready yet */ }
  }

  const total = posts.length + scammers.length;

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-[#1A3C6E] mb-6">
          Shakisha / Search
        </h1>

        <form method="GET" className="flex gap-3 mb-8">
          <input
            name="q"
            defaultValue={q}
            placeholder="Izina, telefoni, handle... / Name, phone, handle..."
            autoFocus
            className="flex-1 border-2 border-gray-200 focus:border-[#1A3C6E] rounded-xl px-4 py-3 text-sm outline-none transition"
          />
          <button type="submit" className="bg-[#1A3C6E] text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-800 transition">
            🔍 Shakisha
          </button>
        </form>

        {q && (
          <p className="text-sm text-gray-500 mb-6">
            {total} ibisubizo / results for &quot;<b>{q}</b>&quot;
          </p>
        )}

        {/* Scammer profiles */}
        {scammers.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">
              🎯 Profil z&apos;abanyerere / Scammer Profiles ({scammers.length})
            </h2>
            <div className="space-y-3">
              {scammers.map(s => (
                <Link key={s.id} href={`/scammer/${s.id}`}
                  className="flex items-center justify-between bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition group"
                >
                  <div>
                    <p className="font-bold text-gray-900 group-hover:text-[#1A3C6E]">{s.canonicalName}</p>
                    {s.knownAliases.length > 0 && (
                      <p className="text-xs text-gray-400">aka: {s.knownAliases.slice(0, 3).join(", ")}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-0.5">{s.totalPosts} verified reports</p>
                  </div>
                  <RiskBadge level={s.riskLevel as RiskLevel} score={Number(s.riskScore)} />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Posts */}
        {posts.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">
              📋 Amakuru / Reports ({posts.length})
            </h2>
            <div className="space-y-4">
              {posts.map(post => (
                <PostCard key={post.id} {...post} riskLevel={post.riskLevel} publishedAt={post.publishedAt} />
              ))}
            </div>
          </div>
        )}

        {q && total === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🔍</p>
            <p className="font-semibold">Nta bisubizo / No results for &quot;{q}&quot;</p>
            <p className="text-sm mt-1 mb-6">If you were scammed by this person, be the first to report them.</p>
            <Link href={`/report`} className="bg-red-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition">
              Tanga raporo → Report Scammer
            </Link>
          </div>
        )}

        {!q && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🔍</p>
            <p>Shyira izina, telefoni cyangwa handle yo gushakisha</p>
            <p className="text-sm text-gray-400 mt-1">Enter a name, phone number or social media handle to search</p>
          </div>
        )}
      </main>
    </>
  );
}
