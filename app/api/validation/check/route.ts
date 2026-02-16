import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { validateClaimData } from "@/lib/validation";
import { apiError, apiResponse } from "@/lib/utils";

export async function POST(request: NextRequest) {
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

    const { claimId } = await request.json();

    if (!claimId) {
      return NextResponse.json(apiError("Claim ID is required", 400), {
        status: 400,
      });
    }

    // Verify claim exists and belongs to user
    const claim = await db.claim.findFirst({
      where: {
        id: claimId,
        userId: decoded.userId,
      },
      include: {
        claimData: true,
      },
    });

    if (!claim) {
      return NextResponse.json(apiError("Claim not found", 404), {
        status: 404,
      });
    }

    // Validate the claim data
    const claimData = claim.claimData || {};
    const validationResult = validateClaimData(claimData);

    return NextResponse.json(
      apiResponse(
        {
          claimId,
          validationStatus: validationResult.isValid ? "COMPLETE" : "INCOMPLETE",
          completionPercentage: validationResult.completionPercentage,
          completedFields: validationResult.completedFields,
          totalRequiredFields: validationResult.totalRequiredFields,
          errors: validationResult.errors,
          warnings: validationResult.warnings,
        },
        200
      ),
      { status: 200 }
    );
  } catch (error) {
    console.error("Validation endpoint error:", error);
    return NextResponse.json(
      apiError("Failed to validate claim"),
      { status: 500 }
    );
  }
}
