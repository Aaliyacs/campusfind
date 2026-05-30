import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const locations = searchParams.get("location") ? searchParams.get("location")?.split(",") : null;
    const minFees = searchParams.get("minFees") ? parseInt(searchParams.get("minFees")!) : null;
    const maxFees = searchParams.get("maxFees") ? parseInt(searchParams.get("maxFees")!) : null;
    const minRating = searchParams.get("minRating") ? parseFloat(searchParams.get("minRating")!) : null;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "6");
    const skip = (page - 1) * limit;

    // Build the query conditions
    const where: any = {};

    if (search) {
      where.name = {
        contains: search,
        mode: "insensitive",
      };
    }

    if (locations && locations.length > 0 && locations[0] !== "") {
      where.OR = [
        { location: { in: locations } },
        { state: { in: locations } }
      ];
    }

    if (minFees !== null || maxFees !== null) {
      where.fees = {};
      if (minFees !== null) where.fees.gte = minFees;
      if (maxFees !== null) where.fees.lte = maxFees;
    }

    if (minRating !== null) {
      where.rating = {
        gte: minRating,
      };
    }

    // Execute queries
    const [colleges, total] = await prisma.$transaction([
      prisma.college.findMany({
        where,
        skip,
        take: limit,
        orderBy: { rating: "desc" },
      }),
      prisma.college.count({ where }),
    ]);

    return NextResponse.json({
      colleges,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    console.error("Colleges API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch colleges" },
      { status: 500 }
    );
  }
}
