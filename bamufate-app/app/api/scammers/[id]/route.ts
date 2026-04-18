import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const scammer = await prisma.scammer.findUnique({
      where: { id: params.id },
      include: {
        posts: {
          where: { status: "published" },
          orderBy: { publishedAt: "desc" },
          include: {
            testimonies: {
              where: { status: "verified" },
              orderBy: { createdAt: "desc" },
            },
          },
        },
      },
    });

    if (!scammer) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(scammer);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
