import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { postId, storyRw, storyEn, incidentDate } = body;

    if (!postId) return NextResponse.json({ error: "postId required" }, { status: 400 });
    if (!storyRw && !storyEn) return NextResponse.json({ error: "Story required" }, { status: 400 });

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const ipHash = await bcrypt.hash(ip, 8);

    const testimony = await prisma.testimony.create({
      data: {
        postId,
        reporterIpHash: ipHash,
        storyRw: storyRw || null,
        storyEn: storyEn || null,
        incidentDate: incidentDate ? new Date(incidentDate) : null,
        status: "pending",
      },
    });

    return NextResponse.json({ success: true, id: testimony.id }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
