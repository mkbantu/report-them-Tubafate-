import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const take = 20;
  const skip = (page - 1) * take;

  try {
    const where = q
      ? {
          OR: [
            { canonicalName: { contains: q, mode: "insensitive" as const } },
            { knownAliases: { has: q } },
            { knownContacts: { has: q } },
          ],
        }
      : {};

    const [scammers, total] = await Promise.all([
      prisma.scammer.findMany({
        where,
        orderBy: { riskScore: "desc" },
        take,
        skip,
        include: { _count: { select: { posts: true } } },
      }),
      prisma.scammer.count({ where }),
    ]);

    return NextResponse.json({ scammers, total, page, pages: Math.ceil(total / take) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
