import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { apiError, apiResponse, convertBigIntToString } from "@/lib/utils";
import { getPatientRecordIntakeType } from "@/lib/patientRecordIntake";

// File validation constants
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png"];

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

    // Parse form data
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const claimId = formData.get("claimId") as string | null;
    const intakeType = formData.get("documentIntakeType") as string | null;

    // Validate inputs
    if (!file) {
      return NextResponse.json(apiError("No file provided", 400), { status: 400 });
    }

    if (!claimId) {
      return NextResponse.json(apiError("Claim ID is required", 400), { status: 400 });
    }

    if (!intakeType) {
      return NextResponse.json(apiError("Document intake type is required", 400), {
        status: 400,
      });
    }

    const intakeConfig = getPatientRecordIntakeType(intakeType);
    if (!intakeConfig) {
      return NextResponse.json(apiError("Invalid document intake type", 400), {
        status: 400,
      });
    }

    // Get file info
    const fileName = file.name;
    const fileSize = file.size;
    const mimeType = file.type;
    const fileExtension = fileName.split(".").pop()?.toLowerCase() || "";

    // Validate file
    if (fileSize > MAX_FILE_SIZE) {
      return NextResponse.json(
        apiError(`File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`, 400),
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
      return NextResponse.json(
        apiError("File type not supported. Allowed: PDF, JPEG, PNG", 400),
        { status: 400 }
      );
    }

    if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
      return NextResponse.json(
        apiError("Invalid file extension", 400),
        { status: 400 }
      );
    }

    // Verify claim exists and belongs to user
    const claim = await db.claim.findFirst({
      where: {
        id: claimId,
        userId: decoded.userId,
      },
    });

    if (!claim) {
      return NextResponse.json(apiError("Claim not found", 404), { status: 404 });
    }

    // Generate unique file name
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const storedFileName = `${timestamp}_${randomStr}.${fileExtension}`;
    const filePath = join(process.cwd(), "public", "uploads", storedFileName);

    // Convert file to buffer and write
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Ensure uploads directory exists
    await mkdir(join(process.cwd(), "public", "uploads"), { recursive: true });
    await writeFile(filePath, buffer);

    // Save to database
    const document = await db.document.create({
      data: {
        fileName,
        fileType: intakeConfig.bucket.toUpperCase() as "PATIENT_RECORD" | "PHYSICIAN_ORDER" | "SUPPORTING",
        documentIntakeType: intakeConfig.key,
        filePath: `/uploads/${storedFileName}`,
        fileSize,
        mimeType,
        claimId,
        extractionStatus: "PENDING",
      },
    });

    return NextResponse.json(
      apiResponse(
        convertBigIntToString({
          id: document.id,
          claimId: document.claimId,
          fileName: document.fileName,
          fileType: document.fileType,
          documentIntakeType: document.documentIntakeType,
          fileSize: document.fileSize,
          uploadedAt: document.uploadedAt.toISOString(),
          extractionStatus: document.extractionStatus,
        }),
        201
      ),
      { status: 201 }
    );
  } catch (error) {
    console.error("Document upload error:", error);
    return NextResponse.json(
      apiError("Failed to upload document"),
      { status: 500 }
    );
  }
}
