import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

async function getPosts(platform: string, scamType: string, location: string, q: string) {
  try {
    const where: Record<string, unknown> = { status: "published" };
    if (platform)  where.platform = platform;
    if (scamType)  where.scamType = scamType;
    if (location)  where.location = location;
    if (q) where.OR = [
      { titleRw: { contains: q, mode: "insensitive" } },
      { titleEn: { contains: q, mode: "insensitive" } },
      { contactInfo: { contains: q, mode: "insensitive" } },
    ];
    return await prisma.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      take: 30,
    });
  } catch {
    return [];
  }
}

export default async function FeedPage({ searchParams }: { searchParams: Record<string, string> }) {
  const { platform = "", scamType = "", location = "", q = "" } = searchParams;
  const posts = await getPosts(platform, scamType, location, q);

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#1A3C6E]">Amakuru rusange</h1>
            <p className="text-gray-500 text-sm">Public Feed — {posts.length} verified report{posts.length !== 1 ? "s" : ""}</p>
          </div>
          <Link href="/report" className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition">
            + Tanga raporo
          </Link>
        </div>

        {/* Filters */}
        <form method="GET" className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-wrap gap-3">
          <input name="q" defaultValue={q} placeholder="Shakisha izina / Search name..." className="text-sm border border-gray-200 rounded-lg px-3 py-2 flex-1 min-w-[150px]" />
          <select name="platform" defaultValue={platform} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
            <option value="">Platform yose / All</option>
            {["WhatsApp","Facebook","Instagram","X","TikTok","Phone","Other"].map(p => <option key={p}>{p}</option>)}
          </select>
          <select name="scamType" defaultValue={scamType} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
            <option value="">Ubwoko bwose / All Types</option>
            <option value="financial_fraud">Financial Fraud</option>
            <option value="romance">Romance Scam</option>
            <option value="fake_job">Fake Job</option>
            <option value="fake_business">Fake Business</option>
            <option value="impersonation">Impersonation</option>
          </select>
          <select name="location" defaultValue={location} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
            <option value="">Intara zose / All</option>
            {["Kigali","Northern","Southern","Eastern","Western"].map(p => <option key={p}>{p}</option>)}
          </select>
          <button type="submit" className="bg-[#1A3C6E] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition">
            Shakisha / Search
          </button>
        </form>

        {/* Posts */}
        <div className="space-y-4">
          {posts.map(post => (
            <PostCard key={post.id} {...post}
              riskLevel={post.riskLevel}
              publishedAt={post.publishedAt}
            />
          ))}
        </div>

        {posts.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-3">📭</p>
            <p className="font-semibold">Nta makuru abonetse</p>
            <p className="text-sm">No reports found. Be the first to report a scammer.</p>
            <Link href="/report" className="mt-4 inline-block bg-red-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition">
              Tanga raporo →
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
