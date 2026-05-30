import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const saved = await prisma.savedCollege.findMany({
      where: { userId },
      include: {
        college: true,
      },
    });

    const savedIds = saved.map((s) => s.collegeId);
    const savedColleges = saved.map((s) => ({
      ...s.college,
      courses: s.college.courses as any, // Cast courses field
    }));

    return NextResponse.json({ savedIds, savedColleges });
  } catch (error: any) {
    console.error("Fetch saved colleges error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch saved colleges" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { collegeId } = await request.json();
    if (!collegeId) {
      return NextResponse.json({ error: "College ID is required" }, { status: 400 });
    }

    const userId = (session.user as any).id;

    // Check if already saved
    const existing = await prisma.savedCollege.findUnique({
      where: {
        userId_collegeId: {
          userId,
          collegeId,
        },
      },
    });

    if (existing) {
      // Unsave
      await prisma.savedCollege.delete({
        where: {
          id: existing.id,
        },
      });
      return NextResponse.json({ saved: false, message: "College removed from favorites" });
    } else {
      // Save
      await prisma.savedCollege.create({
        data: {
          userId,
          collegeId,
        },
      });
      return NextResponse.json({ saved: true, message: "College saved to favorites" });
    }
  } catch (error: any) {
    console.error("Save college error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to toggle save state" },
      { status: 500 }
    );
  }
}
