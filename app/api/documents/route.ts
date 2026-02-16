import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { apiError, apiResponse, convertBigIntToString } from "@/lib/utils";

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

    // Build where clause
    const where: Prisma.DocumentWhereInput = {};
    if (claimId) {
      where.claimId = claimId;
    }

    // If no claimId, get all documents for user's claims
    if (!claimId) {
      where.claim = {
        userId: decoded.userId,
      };
    } else {
      // Verify claim belongs to user
      const claim = await db.claim.findFirst({
        where: {
          id: claimId,
          userId: decoded.userId,
        },
      });

      if (!claim) {
        return NextResponse.json(apiError("Claim not found", 404), { status: 404 });
      }
    }

    // Get documents
    const documents = await db.document.findMany({
      where,
      orderBy: { uploadedAt: "desc" },
    });

    return NextResponse.json(
      apiResponse(
        convertBigIntToString({
          documents: documents.map((doc) => ({
            id: doc.id,
            claimId: doc.claimId,
            fileName: doc.fileName,
            fileType: doc.fileType,
            documentIntakeType: doc.documentIntakeType,
            fileSize: doc.fileSize,
            filePath: doc.filePath,
            extractionStatus: doc.extractionStatus,
            createdAt: doc.uploadedAt.toISOString(),
            uploadedAt: doc.uploadedAt.toISOString(),
          })),
          total: documents.length,
        }),
        200
      ),
      { status: 200 }
    );
  } catch (error) {
    console.error("Documents fetch error:", error);
    return NextResponse.json(
      apiError("Failed to fetch documents"),
      { status: 500 }
    );
  }
}
