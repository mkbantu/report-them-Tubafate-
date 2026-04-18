import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateRiskScore, getRiskLevel } from "@/lib/riskScore";
import { isSameScammer } from "@/lib/deduplication";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { submissionId, titleRw, titleEn, summaryRw, summaryEn, platform, contactInfo, scamType, location } = body;

    const submission = await prisma.submission.findUnique({ where: { id: submissionId } });
    if (!submission) return NextResponse.json({ error: "Submission not found" }, { status: 404 });

    const mod = await prisma.user.findUnique({ where: { email: (session.user as any).email } });
    if (!mod) return NextResponse.json({ error: "Moderator not found" }, { status: 404 });

    // --- Deduplication: find or create scammer profile ---
    const allScammers = await prisma.scammer.findMany();
    let scammer = allScammers.find(s =>
      isSameScammer(submission.scammerName, submission.contactInfo, s.canonicalName, s.knownContacts[0] || "")
    );

    if (!scammer) {
      scammer = await prisma.scammer.create({
        data: {
          canonicalName: submission.scammerName,
          knownAliases:  [],
          knownContacts: [submission.contactInfo],
          totalPosts:    0,
          riskScore:     0,
          riskLevel:     "low",
        },
      });
    } else {
      // Update known contacts
      const contacts = Array.from(new Set([...scammer.knownContacts, submission.contactInfo]));
      await prisma.scammer.update({ where: { id: scammer.id }, data: { knownContacts: contacts } });
    }

    // --- Create post ---
    const post = await prisma.post.create({
      data: {
        submissionId,
        scammerId:     scammer.id,
        authorModId:   mod.id,
        titleRw,  titleEn,
        summaryRw, summaryEn,
        platform:    platform as any,
        contactInfo,
        scamType:    scamType as any,
        location:    location as any,
        riskLevel:   "low",
        status:      "published",
        publishedAt: new Date(),
      },
    });

    // --- Update scammer stats & risk score ---
    const postCount = await prisma.post.count({ where: { scammerId: scammer.id, status: "published" } });
    const testimonyCnt = await prisma.testimony.count({
      where: { post: { scammerId: scammer.id }, status: "verified" },
    });
    const newScore = calculateRiskScore(postCount, testimonyCnt);
    const newLevel = getRiskLevel(newScore);

    await prisma.scammer.update({
      where: { id: scammer.id },
      data: { totalPosts: postCount, riskScore: newScore, riskLevel: newLevel },
    });
    await prisma.post.update({ where: { id: post.id }, data: { riskLevel: newLevel } });

    // --- Mark submission done ---
    await prisma.submission.update({
      where: { id: submissionId },
      data: { stage: "DONE", mod1Id: mod.id, mod1Verdict: "CREDIBLE" },
    });

    // --- Audit log ---
    await prisma.auditLog.create({
      data: { actorId: mod.id, action: "PUBLISH_POST", targetType: "posts", targetId: post.id },
    });

    return NextResponse.json({ success: true, postId: post.id }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
