import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ReviewActions from "./ReviewActions";

export default async function ReviewSubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let sub: any;
  try {
    sub = await prisma.submission.findUnique({ where: { id } });
  } catch { sub = null; }
  if (!sub) notFound();

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-[#1A3C6E] mb-6">Review Submission</h1>

      {/* Submission details */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          {[
            ["Scammer Name",  sub.scammerName],
            ["Platform",      sub.platform],
            ["Contact Info",  sub.contactInfo],
            ["Scam Type",     sub.scamType.replace(/_/g, " ")],
            ["Province",      sub.location],
            ["Incident Date", new Date(sub.incidentDate).toLocaleDateString()],
            ["Auto Tag",      sub.autoTag],
            ["Stage",         sub.stage],
            ["Reporter",      sub.reporterName || "Anonymous"],
            ["Submitted",     new Date(sub.createdAt).toLocaleString()],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">{k}</p>
              <p className="font-medium text-gray-800 mt-0.5">{v}</p>
            </div>
          ))}
        </div>

        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">Raw Story</p>
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 border border-gray-200 whitespace-pre-wrap">
            {sub.rawStory}
          </div>
        </div>

        {sub.evidenceUrl && (
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">Evidence</p>
            <img src={sub.evidenceUrl} alt="Evidence" className="rounded-lg max-h-64 object-contain border" />
          </div>
        )}
      </div>

      {/* Review actions */}
      <ReviewActions submissionId={sub.id} scammerName={sub.scammerName}
        platform={sub.platform} contactInfo={sub.contactInfo}
        scamType={sub.scamType} location={sub.location}
      />
    </div>
  );
}
