import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { apiError, apiResponse } from "@/lib/utils";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    // Get narrative and verify ownership
    const narrative = await db.narrative.findFirst({
      where: {
        id,
        claim: {
          userId: decoded.userId,
        },
      },
    });

    if (!narrative) {
      return NextResponse.json(apiError("Narrative not found", 404), {
        status: 404,
      });
    }

    return NextResponse.json(
      apiResponse(
        {
          id: narrative.id,
          claimId: narrative.claimId,
          version: narrative.version,
          content: narrative.content,
          generatedAt: narrative.generatedAt.toISOString(),
          generationStatus: narrative.generationStatus,
          aiModel: narrative.aiModel,
          tokenUsage: narrative.tokenUsage,
          isFinal: narrative.isFinal,
        },
        200
      ),
      { status: 200 }
    );
  } catch (error) {
    console.error("Get narrative error:", error);
    return NextResponse.json(
      apiError("Failed to fetch narrative"),
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const { content } = await request.json();

    if (!content) {
      return NextResponse.json(apiError("Content is required", 400), {
        status: 400,
      });
    }

    // Get narrative and verify ownership
    const narrative = await db.narrative.findFirst({
      where: {
        id,
        claim: {
          userId: decoded.userId,
        },
      },
    });

    if (!narrative) {
      return NextResponse.json(apiError("Narrative not found", 404), {
        status: 404,
      });
    }

    // Update narrative
    const updated = await db.narrative.update({
      where: { id },
      data: { content },
    });

    return NextResponse.json(
      apiResponse(
        {
          id: updated.id,
          claimId: updated.claimId,
          version: updated.version,
          content: updated.content,
          generatedAt: updated.generatedAt.toISOString(),
          generationStatus: updated.generationStatus,
          isFinal: updated.isFinal,
        },
        200
      ),
      { status: 200 }
    );
  } catch (error) {
    console.error("Update narrative error:", error);
    return NextResponse.json(
      apiError("Failed to update narrative"),
      { status: 500 }
    );
  }
}
