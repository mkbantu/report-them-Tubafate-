import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const { action, rejectionReason } = await req.json();
    const mod = await prisma.user.findUnique({ where: { email: (session.user as any).email } });

    if (action === "reject") {
      await prisma.submission.update({
        where: { id },
        data: {
          stage:           "REJECTED",
          mod1Id:          mod?.id,
          mod1Verdict:     "FALSE_REPORT",
        },
      });

      if (mod) {
        await prisma.auditLog.create({
          data: { actorId: mod.id, action: "REJECT_SUBMISSION", targetType: "submissions", targetId: id, note: rejectionReason },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
