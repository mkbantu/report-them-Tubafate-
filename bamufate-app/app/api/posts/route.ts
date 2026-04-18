import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const posts = await prisma.post.findMany({
      where: { status: "published" },
      orderBy: { publishedAt: "desc" },
      take: 20,
      select: {
        id: true,
        titleEn: true,
        titleRw: true,
        summaryEn: true,
        summaryRw: true,
        platform: true,
        scamType: true,
        contactInfo: true,
        location: true,
        riskLevel: true,
        testimonyCount: true,
        evidenceUrl: true,
        publishedAt: true,
      },
    });
    return NextResponse.json(posts);
  } catch (error) {
    console.error("Feed error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
