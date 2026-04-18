import { prisma } from "@/lib/prisma";
import RiskBadge from "@/components/RiskBadge";
import ScamTypeBadge from "@/components/ScamTypeBadge";
import Link from "next/link";
import type { RiskLevel } from "@/lib/riskScore";

export default async function AdminPostsPage() {
  let posts: any[] = [];
  try {
    posts = await prisma.post.findMany({
      orderBy: { publishedAt: "desc" },
      take: 50,
      include: { _count: { select: { testimonies: true, votes: true } } },
    });
  } catch { /* db not ready */ }

  const statusColor: Record<string, string> = {
    published:    "bg-green-100 text-green-700",
    under_review: "bg-yellow-100 text-yellow-700",
    unpublished:  "bg-gray-100 text-gray-500",
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1A3C6E] mb-6">
        Posts — Amakuru ashyizwe ahagaragara ({posts.length})
      </h1>

      {posts.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          <p className="text-4xl mb-3">📭</p>
          <p>No posts yet. Approve submissions to create posts.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map(post => (
            <div key={post.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${statusColor[post.status]}`}>
                      {post.status}
                    </span>
                    <ScamTypeBadge type={post.scamType} />
                  </div>
                  <p className="font-bold text-gray-900">{post.titleRw}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{post.titleEn}</p>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{post.summaryRw}</p>
                  <p className="text-xs text-gray-400 mt-1 font-mono">{post.contactInfo} · {post.platform} · {post.location}</p>
                  <p className="text-xs text-gray-300 mt-1">
                    💬 {post._count.testimonies} testimonies · 👍 {post._count.votes} votes
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <RiskBadge level={post.riskLevel as RiskLevel} />
                  {post.scammerId && (
                    <Link href={`/scammer/${post.scammerId}`} className="text-xs text-[#1A3C6E] hover:underline">
                      View Profile →
                    </Link>
                  )}
                  <p className="text-xs text-gray-400">
                    {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : "—"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
