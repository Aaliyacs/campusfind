import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: collegeId } = params;
    const { rating, comment } = await request.json();

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be an integer between 1 and 5" },
        { status: 400 }
      );
    }

    if (!comment || comment.trim().length < 5) {
      return NextResponse.json(
        { error: "Comment must be at least 5 characters long" },
        { status: 400 }
      );
    }

    const userId = (session.user as any).id;

    // Create review
    const review = await prisma.review.create({
      data: {
        rating: parseInt(rating),
        comment: comment.trim(),
        userId,
        collegeId,
      },
    });

    // Recalculate college rating
    const allReviews = await prisma.review.findMany({
      where: { collegeId },
      select: { rating: true },
    });

    const averageRating =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    // Update the college with the new average rating
    await prisma.college.update({
      where: { id: collegeId },
      data: {
        rating: Math.round(averageRating * 10) / 10,
      },
    });

    return NextResponse.json({
      message: "Review added successfully",
      review,
    });
  } catch (error: any) {
    console.error("Add review error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to add review" },
      { status: 500 }
    );
  }
}
