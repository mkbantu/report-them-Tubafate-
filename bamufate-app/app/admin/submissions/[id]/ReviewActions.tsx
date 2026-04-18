"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  submissionId: string;
  scammerName: string;
  platform: string;
  contactInfo: string;
  scamType: string;
  location: string;
}

export default function ReviewActions(props: Props) {
  const { submissionId, scammerName, platform, contactInfo, scamType, location } = props;
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Post form state
  const [titleRw, setTitleRw] = useState(`Umunyerere akoresha ${platform}: ${scammerName}`);
  const [titleEn, setTitleEn] = useState(`Scammer on ${platform}: ${scammerName}`);
  const [summaryRw, setSummaryRw] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [action, setAction] = useState<"approve" | "reject" | null>(null);

  async function approve() {
    if (!summaryRw || !summaryEn) return alert("Andika incamake mu ndimi zombi / Write summary in both languages");
    setLoading(true);
    const res = await fetch("/api/admin/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, titleRw, titleEn, summaryRw, summaryEn, platform, contactInfo, scamType, location }),
    });
    if (res.ok) {
      router.push("/admin/submissions");
      router.refresh();
    } else {
      alert("Error creating post");
    }
    setLoading(false);
  }

  async function reject() {
    if (!rejectReason) return alert("Tanga impamvu / Give a reason");
    setLoading(true);
    await fetch(`/api/admin/submissions/${submissionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reject", rejectionReason: rejectReason }),
    });
    router.push("/admin/submissions");
    router.refresh();
    setLoading(false);
  }

  return (
    <div className="space-y-4">
      {/* Action buttons */}
      {!action && (
        <div className="flex gap-3">
          <button onClick={() => setAction("approve")}
            className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition">
            ✅ Approve & Publish
          </button>
          <button onClick={() => setAction("reject")}
            className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition">
            ❌ Reject
          </button>
        </div>
      )}

      {/* Approve form */}
      {action === "approve" && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-green-800">Create Public Post</h3>
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase">Title (Kinyarwanda)</label>
            <input value={titleRw} onChange={e => setTitleRw(e.target.value)} className="w-full mt-1 border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase">Title (English)</label>
            <input value={titleEn} onChange={e => setTitleEn(e.target.value)} className="w-full mt-1 border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase">Summary (Kinyarwanda) *</label>
            <textarea rows={3} value={summaryRw} onChange={e => setSummaryRw(e.target.value)} placeholder="Sobanura ibyabaye mu Kinyarwanda..." className="w-full mt-1 border rounded-lg px-3 py-2 text-sm resize-none" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase">Summary (English) *</label>
            <textarea rows={3} value={summaryEn} onChange={e => setSummaryEn(e.target.value)} placeholder="Describe what happened in English..." className="w-full mt-1 border rounded-lg px-3 py-2 text-sm resize-none" />
          </div>
          <div className="flex gap-3">
            <button onClick={approve} disabled={loading} className="flex-1 bg-green-600 text-white py-2.5 rounded-lg font-bold disabled:bg-gray-300 transition">
              {loading ? "Publishing..." : "✅ Publish Post"}
            </button>
            <button onClick={() => setAction(null)} className="px-4 py-2 text-gray-500 hover:text-gray-700 transition">Cancel</button>
          </div>
        </div>
      )}

      {/* Reject form */}
      {action === "reject" && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-red-800">Reject Submission</h3>
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase">Reason for rejection *</label>
            <textarea rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Explain why this submission is rejected..." className="w-full mt-1 border rounded-lg px-3 py-2 text-sm resize-none" />
          </div>
          <div className="flex gap-3">
            <button onClick={reject} disabled={loading} className="flex-1 bg-red-600 text-white py-2.5 rounded-lg font-bold disabled:bg-gray-300 transition">
              {loading ? "Rejecting..." : "❌ Reject Submission"}
            </button>
            <button onClick={() => setAction(null)} className="px-4 py-2 text-gray-500 hover:text-gray-700 transition">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
