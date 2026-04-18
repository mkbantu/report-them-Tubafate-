import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

async function getStats() {
  try {
    const [pending, verified, scammers, testimonies] = await Promise.all([
      prisma.submission.count({ where: { stage: { in: ["STAGE_1", "STAGE_2", "STAGE_2B"] } } }),
      prisma.post.count({ where: { status: "published" } }),
      prisma.scammer.count(),
      prisma.testimony.count({ where: { status: "pending" } }),
    ]);
    return { pending, verified, scammers, testimonies };
  } catch {
    return { pending: 0, verified: 0, scammers: 0, testimonies: 0 };
  }
}

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  const stats = await getStats();

  const cards = [
    { num: stats.pending,     label: "Pending Submissions", sub: "Waiting for review",  href: "/admin/submissions", color: "border-l-yellow-400",  icon: "📥" },
    { num: stats.verified,    label: "Published Posts",     sub: "Live on public feed",  href: "/admin/posts",       color: "border-l-green-400",  icon: "✅" },
    { num: stats.scammers,    label: "Scammer Profiles",    sub: "Deduplicated records", href: "/admin/scammers",    color: "border-l-blue-400",   icon: "🎯" },
    { num: stats.testimonies, label: "Pending Testimonies", sub: "Awaiting moderation",  href: "/admin/submissions", color: "border-l-orange-400", icon: "💬" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1A3C6E]">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          Murakaza neza, <b>{session?.user?.name}</b> — Welcome back
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
        {cards.map(({ num, label, sub, href, color, icon }) => (
          <Link key={label} href={href}
            className={`bg-white rounded-xl border-l-4 ${color} shadow-sm p-5 hover:shadow-md transition`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{icon}</span>
              <span className="text-3xl font-bold text-[#1A3C6E]">{num}</span>
            </div>
            <p className="font-semibold text-gray-800 text-sm">{label}</p>
            <p className="text-gray-400 text-xs mt-0.5">{sub}</p>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link href="/admin/submissions" className="flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-xl hover:bg-yellow-100 transition">
            <span className="text-2xl">📥</span>
            <div>
              <p className="font-semibold text-sm text-gray-800">Review Submissions</p>
              <p className="text-xs text-gray-500">{stats.pending} waiting</p>
            </div>
          </Link>
          <Link href="/feed" className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition">
            <span className="text-2xl">🌐</span>
            <div>
              <p className="font-semibold text-sm text-gray-800">View Public Feed</p>
              <p className="text-xs text-gray-500">{stats.verified} published posts</p>
            </div>
          </Link>
          <Link href="/admin/scammers" className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition">
            <span className="text-2xl">🔀</span>
            <div>
              <p className="font-semibold text-sm text-gray-800">Merge Scammers</p>
              <p className="text-xs text-gray-500">Deduplicate profiles</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
