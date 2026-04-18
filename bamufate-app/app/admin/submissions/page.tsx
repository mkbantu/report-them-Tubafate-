import { prisma } from "@/lib/prisma";
import Link from "next/link";

const stageColor: Record<string, string> = {
  STAGE_1:  "bg-blue-100 text-blue-700",
  STAGE_2:  "bg-yellow-100 text-yellow-700",
  STAGE_2B: "bg-orange-100 text-orange-700",
  STAGE_3:  "bg-purple-100 text-purple-700",
  DONE:     "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
};

export default async function SubmissionsPage() {
  let submissions: any[] = [];
  try {
    submissions = await prisma.submission.findMany({
      where: { stage: { notIn: ["DONE", "REJECTED"] } },
      orderBy: { createdAt: "desc" },
    });
  } catch { /* db not ready */ }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1A3C6E]">Submissions — Ibyo byatanzwe</h1>
          <p className="text-gray-500 text-sm">{submissions.length} pending review</p>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          <p className="text-4xl mb-3">🎉</p>
          <p className="font-semibold">Queue is empty — Nta bisubizwa!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map(sub => (
            <div key={sub.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${stageColor[sub.stage]}`}>
                      {sub.stage}
                    </span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      sub.autoTag === "CLEAN" ? "bg-green-100 text-green-700" :
                      sub.autoTag === "FLAGGED" ? "bg-yellow-100 text-yellow-700" :
                      "bg-red-100 text-red-700"
                    }`}>
                      {sub.autoTag}
                    </span>
                  </div>
                  <p className="font-bold text-gray-900">{sub.scammerName}</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {sub.platform} · {sub.scamType.replace(/_/g, " ")} · {sub.location}
                  </p>
                  <p className="text-xs text-gray-400 font-mono mt-0.5">{sub.contactInfo}</p>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{sub.rawStory}</p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <Link href={`/admin/submissions/${sub.id}`}
                    className="bg-[#1A3C6E] text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-blue-800 transition text-center"
                  >
                    Review →
                  </Link>
                  <p className="text-xs text-gray-400 text-center">
                    {new Date(sub.createdAt).toLocaleDateString()}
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
