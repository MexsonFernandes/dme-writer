import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { apiError, apiResponse } from "@/lib/utils";

const VALID_SEX_VALUES = ["M", "F", "OTHER"] as const;

export async function GET(request: NextRequest) {
  try {
    const db = await getDB();
    const token = extractTokenFromHeader(request.headers.get("authorization"));

    if (!token) {
      return NextResponse.json(apiError("Unauthorized", 401), { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(apiError("Unauthorized", 401), { status: 401 });
    }

    const patients = await db.patient.findMany({
      where: { userId: decoded.userId },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      include: {
        _count: {
          select: { claims: true },
        },
      },
    });

    return NextResponse.json(
      apiResponse({
        patients: patients.map((patient) => ({
          id: patient.id,
          userId: patient.userId,
          firstName: patient.firstName,
          lastName: patient.lastName,
          dateOfBirth: patient.dateOfBirth.toISOString(),
          sexAtBirth: patient.sexAtBirth,
          phone: patient.phone,
          email: patient.email,
          addressLine1: patient.addressLine1,
          addressLine2: patient.addressLine2,
          city: patient.city,
          state: patient.state,
          zipCode: patient.zipCode,
          claimsCount: patient._count.claims,
          createdAt: patient.createdAt.toISOString(),
          updatedAt: patient.updatedAt.toISOString(),
        })),
      })
    );
  } catch (error) {
    console.error("Get patients error:", error);
    return NextResponse.json(apiError("Failed to fetch patients", 500), {
      status: 500,
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await getDB();
    const token = extractTokenFromHeader(request.headers.get("authorization"));

    if (!token) {
      return NextResponse.json(apiError("Unauthorized", 401), { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(apiError("Unauthorized", 401), { status: 401 });
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      dateOfBirth,
      sexAtBirth,
      phone,
      email,
      addressLine1,
      addressLine2,
      city,
      state,
      zipCode,
    } = body;

    if (!firstName || !lastName || !dateOfBirth) {
      return NextResponse.json(
        apiError("Missing required fields: firstName, lastName, dateOfBirth", 400),
        { status: 400 }
      );
    }

    const dob = new Date(dateOfBirth);
    if (Number.isNaN(dob.getTime())) {
      return NextResponse.json(apiError("Invalid dateOfBirth", 400), { status: 400 });
    }

    if (sexAtBirth && !VALID_SEX_VALUES.includes(sexAtBirth)) {
      return NextResponse.json(apiError("Invalid sexAtBirth value", 400), {
        status: 400,
      });
    }

    const patient = await db.patient.create({
      data: {
        userId: decoded.userId,
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        dateOfBirth: dob,
        sexAtBirth: sexAtBirth || undefined,
        phone: phone ? String(phone).trim() : undefined,
        email: email ? String(email).trim() : undefined,
        addressLine1: addressLine1 ? String(addressLine1).trim() : undefined,
        addressLine2: addressLine2 ? String(addressLine2).trim() : undefined,
        city: city ? String(city).trim() : undefined,
        state: state ? String(state).trim() : undefined,
        zipCode: zipCode ? String(zipCode).trim() : undefined,
      },
      include: {
        _count: {
          select: { claims: true },
        },
      },
    });

    await db.auditLog.create({
      data: {
        userId: decoded.userId,
        action: "PATIENT_CREATED",
        details: JSON.stringify({
          patientId: patient.id,
          fullName: `${patient.firstName} ${patient.lastName}`,
        }),
      },
    });

    return NextResponse.json(
      apiResponse(
        {
          id: patient.id,
          userId: patient.userId,
          firstName: patient.firstName,
          lastName: patient.lastName,
          dateOfBirth: patient.dateOfBirth.toISOString(),
          sexAtBirth: patient.sexAtBirth,
          phone: patient.phone,
          email: patient.email,
          addressLine1: patient.addressLine1,
          addressLine2: patient.addressLine2,
          city: patient.city,
          state: patient.state,
          zipCode: patient.zipCode,
          claimsCount: patient._count.claims,
          createdAt: patient.createdAt.toISOString(),
          updatedAt: patient.updatedAt.toISOString(),
        },
        201
      ),
      { status: 201 }
    );
  } catch (error) {
    console.error("Create patient error:", error);
    return NextResponse.json(apiError("Failed to create patient", 500), {
      status: 500,
    });
  }
}
