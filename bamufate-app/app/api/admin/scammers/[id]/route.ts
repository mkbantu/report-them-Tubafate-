import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateRiskScore, getRiskLevel } from "@/lib/riskScore";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const body = await req.json();
    const { action } = body;

    /* ---- Add alias ---- */
    if (action === "add_alias") {
      const { alias } = body as { alias: string };
      const scammer = await prisma.scammer.findUnique({ where: { id } });
      if (!scammer) return NextResponse.json({ error: "Not found" }, { status: 404 });

      const aliases = Array.from(new Set([...scammer.knownAliases, alias]));
      await prisma.scammer.update({ where: { id }, data: { knownAliases: aliases } });

      const mod = await prisma.user.findUnique({ where: { email: (session.user as any).email } });
      if (mod) {
        await prisma.auditLog.create({
          data: {
            actorId: mod.id,
            action: "ADD_ALIAS",
            targetType: "scammers",
            targetId: id,
            note: alias,
          },
        });
      }

      return NextResponse.json({ success: true });
    }

    /* ---- Merge into another profile ---- */
    if (action === "merge_into") {
      const { targetId } = body as { targetId: string };
      if (id === targetId) return NextResponse.json({ error: "Cannot merge into itself" }, { status: 400 });

      const [source, target] = await Promise.all([
        prisma.scammer.findUnique({ where: { id } }),
        prisma.scammer.findUnique({ where: { id: targetId } }),
      ]);
      if (!source) return NextResponse.json({ error: "Source not found" }, { status: 404 });
      if (!target) return NextResponse.json({ error: "Target not found" }, { status: 404 });

      // Merge contacts & aliases
      const mergedContacts = Array.from(new Set([...target.knownContacts, ...source.knownContacts]));
      const mergedAliases  = Array.from(new Set([...target.knownAliases,  ...source.knownAliases, source.canonicalName]));

      // Re-parent all posts from source → target
      await prisma.post.updateMany({ where: { scammerId: id }, data: { scammerId: targetId } });

      // Recalculate risk for target
      const postCount    = await prisma.post.count({ where: { scammerId: targetId, status: "published" } });
      const testimonyCnt = await prisma.testimony.count({
        where: { post: { scammerId: targetId }, status: "verified" },
      });
      const newScore = calculateRiskScore(postCount, testimonyCnt);
      const newLevel = getRiskLevel(newScore);

      await prisma.scammer.update({
        where: { id: targetId },
        data: {
          knownContacts: mergedContacts,
          knownAliases:  mergedAliases,
          totalPosts:    postCount,
          riskScore:     newScore,
          riskLevel:     newLevel,
        },
      });

      // Delete the source profile
      await prisma.scammer.delete({ where: { id } });

      const mod = await prisma.user.findUnique({ where: { email: (session.user as any).email } });
      if (mod) {
        await prisma.auditLog.create({
          data: {
            actorId: mod.id,
            action: "MERGE_SCAMMER",
            targetType: "scammers",
            targetId,
            note: `merged ${id} (${source.canonicalName}) into ${targetId} (${target.canonicalName})`,
          },
        });
      }

      return NextResponse.json({ success: true, targetId });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
