import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { apiError, apiResponse, convertBigIntToString } from "@/lib/utils";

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

    // Get document and verify ownership
    const document = await db.document.findFirst({
      where: {
        id,
        claim: {
          userId: decoded.userId,
        },
      },
    });

    if (!document) {
      return NextResponse.json(apiError("Document not found", 404), { status: 404 });
    }

    return NextResponse.json(
      apiResponse(
        convertBigIntToString({
          id: document.id,
          claimId: document.claimId,
          fileName: document.fileName,
          filePath: document.filePath,
          fileType: document.fileType,
          documentIntakeType: document.documentIntakeType,
          fileSize: document.fileSize,
          extractionStatus: document.extractionStatus,
          extractedData: document.extractedData,
          uploadedAt: document.uploadedAt.toISOString(),
        }),
        200
      ),
      { status: 200 }
    );
  } catch (error) {
    console.error("Document fetch error:", error);
    return NextResponse.json(
      apiError("Failed to fetch document"),
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    // Get document and verify ownership
    const document = await db.document.findFirst({
      where: {
        id,
        claim: {
          userId: decoded.userId,
        },
      },
    });

    if (!document) {
      return NextResponse.json(apiError("Document not found", 404), { status: 404 });
    }

    // Delete document from database
    await db.document.delete({
      where: { id },
    });

    // TODO: Delete file from storage
    // await unlink(join(process.cwd(), "public", document.filePath));

    return NextResponse.json(
      apiResponse({
        message: "Document deleted successfully",
      }, 200),
      { status: 200 }
    );
  } catch (error) {
    console.error("Document delete error:", error);
    return NextResponse.json(
      apiError("Failed to delete document"),
      { status: 500 }
    );
  }
}
