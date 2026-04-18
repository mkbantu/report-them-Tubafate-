import Link from "next/link";
import RiskBadge from "./RiskBadge";
import ScamTypeBadge from "./ScamTypeBadge";
import type { RiskLevel } from "@/lib/riskScore";

interface PostCardProps {
  id: string;
  titleRw: string;
  titleEn: string;
  platform: string;
  scamType: string;
  contactInfo: string;
  location: string;
  riskLevel: string;
  testimonyCount: number;
  publishedAt: Date | string | null;
  scammerId?: string | null;
}

export default function PostCard(props: PostCardProps) {
  const {
    id, titleRw, titleEn, platform, scamType,
    contactInfo, location, riskLevel, testimonyCount, publishedAt, scammerId
  } = props;

  const dateStr = publishedAt
    ? new Date(publishedAt).toLocaleDateString("rw-RW", { year: "numeric", month: "short", day: "numeric" })
    : "";

  const platformColors: Record<string, string> = {
    WhatsApp:  "bg-green-100 text-green-700",
    Facebook:  "bg-blue-100 text-blue-700",
    Instagram: "bg-pink-100 text-pink-700",
    X:         "bg-gray-100 text-gray-700",
    TikTok:    "bg-black text-white",
    Phone:     "bg-teal-100 text-teal-700",
    Other:     "bg-gray-100 text-gray-600",
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition group">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-gray-900 text-base leading-tight group-hover:text-[#1A3C6E] transition">
            {titleRw}
          </h2>
          <p className="text-gray-400 text-xs mt-0.5 truncate">{titleEn}</p>
        </div>
        <RiskBadge level={riskLevel as RiskLevel} />
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${platformColors[platform] || platformColors.Other}`}>
          {platform}
        </span>
        <ScamTypeBadge type={scamType} />
        <span className="bg-gray-100 text-gray-500 text-xs px-2.5 py-1 rounded-full">
          📍 {location}
        </span>
      </div>

      <p className="text-xs text-gray-500 mb-3">
        📞 <span className="font-mono">{contactInfo}</span>
      </p>

      <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-100 pt-3 mt-1">
        <span>
          👥 <b className="text-gray-600">{testimonyCount}</b> {testimonyCount === 1 ? "umuntu" : "abantu"} bavuga ibimwe
        </span>
        <div className="flex items-center gap-3">
          <span>{dateStr}</span>
          {scammerId && (
            <Link href={`/scammer/${scammerId}`} className="text-[#1A3C6E] hover:underline font-semibold">
              Reba profil →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
