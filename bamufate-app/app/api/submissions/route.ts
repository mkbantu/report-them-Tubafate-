import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { reporterName, scammerName, platform, contactInfo, scamType, rawStory, incidentDate, location } = body;

    // Basic validation
    if (!scammerName || !platform || !contactInfo || !scamType || !rawStory || !incidentDate || !location) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (rawStory.length < 50) {
      return NextResponse.json({ error: "Description must be at least 50 characters" }, { status: 400 });
    }

    // Hash the IP address for anonymity
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "unknown";
    const ipHash = await bcrypt.hash(ip, 10);

    // Auto-check: spam detection (simple version for MVP)
    // In production: check how many submissions from same IP in 24h
    let autoTag: "CLEAN" | "FLAGGED" | "SPAM_SUSPECTED" = "CLEAN";

    const submission = await prisma.submission.create({
      data: {
        reporterName: reporterName || null,
        reporterIpHash: ipHash,
        scammerName,
        platform: platform as any,
        contactInfo,
        scamType: scamType as any,
        rawStory,
        evidenceUrl: null,
        location: location as any,
        incidentDate: new Date(incidentDate),
        autoTag,
        stage: "STAGE_1",
      },
    });

    return NextResponse.json({ success: true, id: submission.id }, { status: 201 });
  } catch (error) {
    console.error("Submission error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  // Only for admin use — will add auth protection later
  const submissions = await prisma.submission.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json(submissions);
}
