import Navbar from "@/components/Navbar";
import RiskBadge from "@/components/RiskBadge";
import ScamTypeBadge from "@/components/ScamTypeBadge";
import TestimonyForm from "@/components/TestimonyForm";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import type { RiskLevel } from "@/lib/riskScore";

export default async function ScammerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let scammer;
  try {
    scammer = await prisma.scammer.findUnique({
      where: { id },
      include: {
        posts: {
          where: { status: "published" },
          orderBy: { publishedAt: "desc" },
          include: {
            testimonies: { where: { status: "verified" }, orderBy: { createdAt: "desc" } },
          },
        },
      },
    });
  } catch {
    scammer = null;
  }

  if (!scammer) notFound();

  const allTestimonies = scammer.posts.flatMap(p => p.testimonies);

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-10">

        {/* Profile header */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-2xl font-bold text-[#1A3C6E]">{scammer.canonicalName}</h1>
              {scammer.knownAliases.length > 0 && (
                <p className="text-gray-500 text-sm mt-1">
                  Izina bawita / Also known as: {scammer.knownAliases.join(", ")}
                </p>
              )}
            </div>
            <RiskBadge level={scammer.riskLevel as RiskLevel} score={Number(scammer.riskScore)} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-center">
            {[
              { num: scammer.totalPosts, label: "Verified Posts / Raporo zemejwe" },
              { num: allTestimonies.length, label: "Testimonies / Inkuru ziyongeye" },
              { num: scammer.knownContacts.length, label: "Known Contacts / Telefoni" },
            ].map(({ num, label }) => (
              <div key={label} className="bg-blue-50 rounded-lg py-3">
                <p className="text-2xl font-bold text-[#1A3C6E]">{num}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            ))}
          </div>

          {scammer.knownContacts.length > 0 && (
            <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-100">
              <p className="text-xs font-semibold text-red-700 mb-1">⚠️ Known contacts — Witonde / Be careful:</p>
              <div className="flex flex-wrap gap-2">
                {scammer.knownContacts.map(c => (
                  <span key={c} className="font-mono text-sm bg-white border border-red-200 text-red-700 px-2 py-1 rounded">{c}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Posts timeline */}
        <h2 className="text-lg font-bold text-[#1A3C6E] mb-3">
          Amakuru ({scammer.posts.length}) — Reports
        </h2>

        <div className="space-y-4 mb-10">
          {scammer.posts.map(post => (
            <div key={post.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="font-bold text-gray-900">{post.titleRw}</h3>
                <ScamTypeBadge type={post.scamType} />
              </div>
              <p className="text-gray-600 text-sm mb-3">{post.summaryRw}</p>
              {post.evidenceUrl && (
                <img src={post.evidenceUrl} alt="Evidence" className="rounded-lg max-h-48 object-cover mb-3 border" />
              )}
              <p className="text-xs text-gray-400">
                {post.platform} · {post.location} · {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ""}
              </p>

              {/* Testimonies under this post */}
              {post.testimonies.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Nabibayeho nanjye — Testimonies ({post.testimonies.length})
                  </p>
                  {post.testimonies.map(t => (
                    <div key={t.id} className="bg-blue-50 rounded-lg p-3 text-sm text-gray-700">
                      <p>{t.storyRw || t.storyEn}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {t.incidentDate ? new Date(t.incidentDate).toLocaleDateString() : ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Add testimony */}
              <div className="mt-4">
                <TestimonyForm postId={post.id} />
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
