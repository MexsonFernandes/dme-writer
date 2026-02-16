import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";

const JWT_SECRET: string = process.env.JWT_SECRET ? String(process.env.JWT_SECRET) : "dme-writer-jwt-secret-key-2026-february-development";
const JWT_EXPIRE_IN: string = process.env.JWT_EXPIRE_IN ? String(process.env.JWT_EXPIRE_IN) : "7d";

export interface DecodedToken {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

/**
 * Hash password using bcryptjs
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcryptjs.genSalt(10);
  return bcryptjs.hash(password, salt);
}

/**
 * Compare password with hash
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcryptjs.compare(password, hash);
}

/**
 * Generate JWT token
 */
export function generateToken(userId: string, email: string): string {
  return jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRE_IN } as any
  );
}

/**
 * Verify JWT token
 */
export function verifyToken(token: string): DecodedToken | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded as DecodedToken;
  } catch (error) {
    return null;
  }
}

/**
 * Extract token from Authorization header
 */
export function extractTokenFromHeader(header: string | null | undefined): string | null {
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }
  return header.slice(7);
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 */
export function isStrongPassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain uppercase letter");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain lowercase letter");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain number");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
