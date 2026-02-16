import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { apiError, apiResponse } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const db = await getDB();
    // Extract and verify token
    const token = extractTokenFromHeader(request.headers.get("authorization"));
    if (!token) {
      return NextResponse.json(apiError("Unauthorized", 401), { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(apiError("Unauthorized", 401), { status: 401 });
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const claimId = searchParams.get("claimId");

    if (!claimId) {
      return NextResponse.json(apiError("Claim ID is required", 400), {
        status: 400,
      });
    }

    // Verify claim belongs to user
    const claim = await db.claim.findFirst({
      where: {
        id: claimId,
        userId: decoded.userId,
      },
    });

    if (!claim) {
      return NextResponse.json(apiError("Claim not found", 404), {
        status: 404,
      });
    }

    // Get narratives for claim
    const narratives = await db.narrative.findMany({
      where: { claimId },
      orderBy: { generatedAt: "desc" },
    });

    return NextResponse.json(
      apiResponse(
        narratives.map((n: any) => ({
          id: n.id,
          claimId: n.claimId,
          version: n.version,
          content: n.content,
          generatedAt: n.generatedAt.toISOString(),
          generationStatus: n.generationStatus,
          aiModel: n.aiModel,
          tokenUsage: n.tokenUsage,
          isFinal: n.isFinal,
        })),
        200
      ),
      { status: 200 }
    );
  } catch (error) {
    console.error("Get narratives error:", error);
    return NextResponse.json(
      apiError("Failed to fetch narratives"),
      { status: 500 }
    );
  }
}
