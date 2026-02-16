import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { comparePassword, generateToken } from "@/lib/auth";
import { apiError, apiResponse, sanitizeUser, withUserFullName } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const db = await getDB();
    const body = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        apiError("Email and password are required", 400),
        { status: 400 }
      );
    }

    // Find user by email
    const user = await db.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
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
        apiError("Invalid email or password", 401),
        { status: 401 }
      );
    }

    // Check if user is active
    if (!user.isActive) {
      return NextResponse.json(
        apiError("Account is inactive", 403),
        { status: 403 }
      );
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      // Log failed login attempt
      await db.auditLog.create({
        data: {
          userId: user.id,
          action: "LOGIN_FAILED",
          details: JSON.stringify({ reason: "Invalid password" }),
        },
      });

      return NextResponse.json(
        apiError("Invalid email or password", 401),
        { status: 401 }
      );
    }

    // Generate token
    const token = generateToken(user.id, user.email);

    // Log successful login
    await db.auditLog.create({
      data: {
        userId: user.id,
        action: "LOGIN_SUCCESS",
        details: JSON.stringify({ email: user.email }),
      },
    });

    return NextResponse.json(
      apiResponse({
        user: sanitizeUser(
          withUserFullName({
            ...user,
          })
        ),
        token,
      })
    );
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      apiError("Internal server error", 500),
      { status: 500 }
    );
  }
}
