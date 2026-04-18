import { prisma } from "@/lib/prisma";
import RiskBadge from "@/components/RiskBadge";
import Link from "next/link";
import type { RiskLevel } from "@/lib/riskScore";

export default async function AdminScammersPage() {
  let scammers: any[] = [];
  try {
    scammers = await prisma.scammer.findMany({
      orderBy: { riskScore: "desc" },
      include: { _count: { select: { posts: true } } },
    });
  } catch { /* db not ready */ }

  const riskOrder: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1A3C6E] mb-6">
        Scammer Profiles — Abaramutsa ({scammers.length})
      </h1>

      {scammers.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          <p className="text-4xl mb-3">🕵️</p>
          <p>No scammer profiles yet. Approve submissions to generate profiles.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {scammers.map(s => (
            <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  {/* Name + aliases */}
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="font-bold text-gray-900">{s.canonicalName}</p>
                    {s.knownAliases.length > 0 && (
                      <span className="text-xs text-gray-400 italic">
                        aka {s.knownAliases.join(", ")}
                      </span>
                    )}
                  </div>

                  {/* Known contacts */}
                  {s.knownContacts.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {s.knownContacts.map((c: string) => (
                        <span key={c} className="font-mono text-xs bg-red-50 border border-red-100 text-red-700 px-2 py-0.5 rounded">
                          {c}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-gray-400">
                    📋 {s._count.posts} post{s._count.posts !== 1 ? "s" : ""} · Risk score: {Number(s.riskScore).toFixed(1)}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <RiskBadge level={s.riskLevel as RiskLevel} score={Number(s.riskScore)} />
                  <Link
                    href={`/scammer/${s.id}`}
                    className="text-xs text-[#1A3C6E] hover:underline"
                    target="_blank"
                  >
                    Public profile →
                  </Link>
                  <ScammerActions scammerId={s.id} canonicalName={s.canonicalName} aliases={s.knownAliases} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Inline client component for per-row actions (alias management)       */
/* ------------------------------------------------------------------ */
import ScammerActions from "./ScammerActions";
