import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { apiError, apiResponse, convertBigIntToString } from "@/lib/utils";

/**
 * GET /api/claims/[id] - Get a specific claim
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = await getDB();
    const { id } = await params;

    // Extract and verify token
    const token = extractTokenFromHeader(request.headers.get("authorization"));
    if (!token) {
      return NextResponse.json(
        apiError("Unauthorized", 401),
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        apiError("Unauthorized", 401),
        { status: 401 }
      );
    }

    // Get claim
    const claim = await db.claim.findUnique({
      where: { id },
      include: {
        patient: true,
        documents: true,
        claimData: true,
        narratives: {
          orderBy: { generatedAt: "desc" },
        },
      },
    });

    if (!claim) {
      return NextResponse.json(
        apiError("Claim not found", 404),
        { status: 404 }
      );
    }

    // Check ownership
    if (claim.userId !== decoded.userId) {
      return NextResponse.json(
        apiError("Forbidden", 403),
        { status: 403 }
      );
    }

    return NextResponse.json(apiResponse(convertBigIntToString(claim)));
  } catch (error) {
    console.error("Get claim error:", error);
    return NextResponse.json(
      apiError("Internal server error", 500),
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/claims/[id] - Update a claim
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = await getDB();
    const { id } = await params;

    // Extract and verify token
    const token = extractTokenFromHeader(request.headers.get("authorization"));
    if (!token) {
      return NextResponse.json(
        apiError("Unauthorized", 401),
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        apiError("Unauthorized", 401),
        { status: 401 }
      );
    }

    // Get claim
    const claim = await db.claim.findUnique({
      where: { id },
    });

    if (!claim) {
      return NextResponse.json(
        apiError("Claim not found", 404),
        { status: 404 }
      );
    }

    // Check ownership
    if (claim.userId !== decoded.userId) {
      return NextResponse.json(
        apiError("Forbidden", 403),
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, status } = body;

    // Update claim
    const updatedClaim = await db.claim.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(status && { status }),
      },
      include: {
        patient: true,
        documents: true,
        claimData: true,
        narratives: {
          orderBy: { version: "desc" },
          take: 1,
        },
      },
    });

    // Log action
    await db.auditLog.create({
      data: {
        userId: decoded.userId,
        claimId: id,
        action: "CLAIM_UPDATED",
        details: JSON.stringify({ updatedFields: { title, status } }),
      },
    });

    return NextResponse.json(apiResponse(convertBigIntToString(updatedClaim)));
  } catch (error) {
    console.error("Update claim error:", error);
    return NextResponse.json(
      apiError("Internal server error", 500),
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/claims/[id] - Delete a claim
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = await getDB();
    const { id } = await params;

    // Extract and verify token
    const token = extractTokenFromHeader(request.headers.get("authorization"));
    if (!token) {
      return NextResponse.json(
        apiError("Unauthorized", 401),
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        apiError("Unauthorized", 401),
        { status: 401 }
      );
    }

    // Get claim
    const claim = await db.claim.findUnique({
      where: { id },
    });

    if (!claim) {
      return NextResponse.json(
        apiError("Claim not found", 404),
        { status: 404 }
      );
    }

    // Check ownership
    if (claim.userId !== decoded.userId) {
      return NextResponse.json(
        apiError("Forbidden", 403),
        { status: 403 }
      );
    }

    // Delete claim (cascade deletes documents, claimData, narratives)
    await db.claim.delete({
      where: { id },
    });

    // Log action
    await db.auditLog.create({
      data: {
        userId: decoded.userId,
        claimId: id,
        action: "CLAIM_DELETED",
        details: JSON.stringify({ claimNumber: claim.claimNumber }),
      },
    });

    return NextResponse.json(
      apiResponse({ message: "Claim deleted successfully" })
    );
  } catch (error) {
    console.error("Delete claim error:", error);
    return NextResponse.json(
      apiError("Internal server error", 500),
      { status: 500 }
    );
  }
}
