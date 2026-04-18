const labels: Record<string, { en: string; rw: string; color: string }> = {
  financial_fraud: { en: "Financial Fraud",    rw: "Uburiganya bw'amafaranga", color: "bg-red-100 text-red-700" },
  romance:         { en: "Romance Scam",       rw: "Uburiganya bw'urukundo",   color: "bg-pink-100 text-pink-700" },
  fake_job:        { en: "Fake Job",           rw: "Akazi k'ikinyoma",          color: "bg-orange-100 text-orange-700" },
  fake_business:   { en: "Fake Business",      rw: "Ubucuruzi bw'ikinyoma",    color: "bg-yellow-100 text-yellow-700" },
  impersonation:   { en: "Impersonation",      rw: "Kwiyita undi muntu",        color: "bg-purple-100 text-purple-700" },
  other:           { en: "Other",              rw: "Ibindi",                    color: "bg-gray-100 text-gray-600" },
};

export default function ScamTypeBadge({ type }: { type: string }) {
  const info = labels[type] || labels.other;
  return (
    <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${info.color}`}>
      {info.rw} / {info.en}
    </span>
  );
}
