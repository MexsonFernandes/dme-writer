import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { apiError, withUserFullName } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const db = await getDB();
    // Extract token from Authorization header
    const token = extractTokenFromHeader(request.headers.get("authorization"));

    if (!token) {
      return NextResponse.json(
        apiError("Missing authorization token", 401),
        { status: 401 }
      );
    }

    // Verify token
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json(
        apiError("Invalid or expired token", 401),
        { status: 401 }
      );
    }

    // Get user from database
    const user = await db.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        providerName: true,
        phone: true,
        address: true,
        city: true,
        state: true,
        zipCode: true,
        npi: true,
        createdAt: true,
        updatedAt: true,
        isActive: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        apiError("User not found", 404),
        { status: 404 }
      );
    }

    // Check if user is active
    if (!user.isActive) {
      return NextResponse.json(
        apiError("Account is inactive", 403),
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: withUserFullName(user),
    });
  } catch (error) {
    console.error("Get me error:", error);
    return NextResponse.json(
      apiError("Internal server error", 500),
      { status: 500 }
    );
  }
}
