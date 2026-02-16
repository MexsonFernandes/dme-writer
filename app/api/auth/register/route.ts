import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import {
  hashPassword,
  generateToken,
  isValidEmail,
  isStrongPassword,
} from "@/lib/auth";
import { apiError, apiResponse, sanitizeUser, withUserFullName } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const db = await getDB();
    const body = await request.json();
    const { email, password, fullName, providerName, phone } = body;

    // Validate input
    if (!email || !password || !fullName || !providerName) {
      return NextResponse.json(
        apiError("Missing required fields: email, password, fullName, providerName", 400),
        { status: 400 }
      );
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return NextResponse.json(
        apiError("Invalid email format", 400),
        { status: 400 }
      );
    }

    // Validate password strength
    const passwordCheck = isStrongPassword(password);
    if (!passwordCheck.isValid) {
      return NextResponse.json(
        apiError("Password does not meet requirements", 400, {
          password: passwordCheck.errors,
        }),
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        apiError("Email already registered", 409),
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        providerName,
        phone: phone || undefined,
      },
    });

    // Generate token
    const token = generateToken(user.id, user.email);

    // Log registration
    await db.auditLog.create({
      data: {
        userId: user.id,
        action: "USER_REGISTERED",
        details: JSON.stringify({ email: user.email }),
      },
    });

    return NextResponse.json(
      apiResponse(
        {
          user: sanitizeUser(
            withUserFullName({
              ...user
            })
          ),
          token,
        },
        201
      ),
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      apiError("Internal server error", 500),
      { status: 500 }
    );
  }
}
