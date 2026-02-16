import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { apiError, apiResponse, generateClaimNumber, convertBigIntToString } from "@/lib/utils";

/**
 * GET /api/claims - List all claims for the authenticated user
 */
export async function GET(request: NextRequest) {
  try {
    console.log("[API] GET /api/claims - Starting request");
    const db = await getDB();
    // Extract and verify token
    const token = extractTokenFromHeader(request.headers.get("authorization"));
    if (!token) {
      console.log("[API] GET /api/claims - No token provided");
      return NextResponse.json(
        apiError("Unauthorized", 401),
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      console.log("[API] GET /api/claims - Invalid token");
      return NextResponse.json(
        apiError("Unauthorized", 401),
        { status: 401 }
      );
    }

    console.log("[API] GET /api/claims - Token verified for user:", decoded.userId);

    // Get pagination params
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status");

    const skip = (page - 1) * limit;

    // Build query
    const where: Prisma.ClaimWhereInput = { userId: decoded.userId };
    if (status) {
      where.status = status;
    }

    console.log("[API] GET /api/claims - Fetching claims with where:", where);

    // Get total count
    const total = await db.claim.count({ where });
    console.log("[API] GET /api/claims - Total claims:", total);

    // Get claims
    const claims = await db.claim.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        patient: true,
        documents: true,
        claimData: true,
      },
    });

    console.log("[API] GET /api/claims - Retrieved", claims.length, "claims");

    return NextResponse.json(
      apiResponse({
        claims: convertBigIntToString(claims),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      })
    );
  } catch (error) {
    console.error("[API] GET /api/claims - Error:", error);
    return NextResponse.json(
      apiError("Internal server error", 500),
      { status: 500 }
    );
  }
}

/**
 * POST /api/claims - Create a new claim
 */
export async function POST(request: NextRequest) {
  try {
    const db = await getDB();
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

    const body = await request.json();
    const { title, patientId } = body;

    if (!title) {
      return NextResponse.json(
        apiError("Title is required", 400),
        { status: 400 }
      );
    }

    // Generate unique claim number
    let claimNumber = generateClaimNumber();
    let exists = await db.claim.findUnique({
      where: { claimNumber },
    });

    while (exists) {
      claimNumber = generateClaimNumber();
      exists = await db.claim.findUnique({
        where: { claimNumber },
      });
    }

    let validatedPatientId: string | undefined;
    if (patientId) {
      const patient = await db.patient.findFirst({
        where: {
          id: patientId,
          userId: decoded.userId,
        },
      });

      if (!patient) {
        return NextResponse.json(
          apiError("Patient not found", 404),
          { status: 404 }
        );
      }

      validatedPatientId = patient.id;
    }

    // Create claim
    const claim = await db.claim.create({
      data: {
        userId: decoded.userId,
        patientId: validatedPatientId,
        title,
        claimNumber,
        status: "DRAFT",
      },
      include: {
        patient: true,
        documents: true,
        claimData: true,
        narratives: true,
      },
    });

    // Log action
    await db.auditLog.create({
      data: {
        userId: decoded.userId,
        claimId: claim.id,
        action: "CLAIM_CREATED",
        details: JSON.stringify({ title, claimNumber }),
      },
    });

    return NextResponse.json(
      apiResponse(claim, 201),
      { status: 201 }
    );
  } catch (error) {
    console.error("Create claim error:", error);
    return NextResponse.json(
      apiError("Internal server error", 500),
      { status: 500 }
    );
  }
}
