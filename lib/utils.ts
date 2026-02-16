/**
 * API Response helper
 */
export function apiResponse<T>(
  data: T,
  statusCode: number = 200
): {
  success: boolean;
  data: T;
  statusCode: number;
} {
  return {
    success: true,
    data,
    statusCode,
  };
}

/**
 * API Error helper
 */
export function apiError(
  message: string,
  statusCode: number = 400,
  errors?: Record<string, string[]>
): {
  success: boolean;
  error: string;
  errors?: Record<string, string[]>;
  statusCode: number;
} {
  return {
    success: false,
    error: message,
    errors,
    statusCode,
  };
}

/**
 * Convert BigInt values to strings for JSON serialization
 */
export function convertBigIntToString(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj === "bigint") {
    return obj.toString();
  }

  if (Array.isArray(obj)) {
    return obj.map(item => convertBigIntToString(item));
  }

  if (typeof obj === "object") {
    const converted: any = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        converted[key] = convertBigIntToString(obj[key]);
      }
    }
    return converted;
  }

  return obj;
}

/**
 * Format date to ISO string
 */
export function formatDate(date: Date): string {
  return date.toISOString();
}

/**
 * Sanitize user data (remove sensitive fields)
 */
export function sanitizeUser(user: any): Omit<typeof user, "password"> {
  const { password, ...rest } = user;
  return rest;
}

/**
 * Ensure user payload always has fullName for frontend compatibility
 */
export function withUserFullName<T extends { fullName?: string; providerName?: string }>(
  user: T
): T & { fullName: string } {
  return {
    ...user,
    fullName: user.fullName || user.providerName || "",
  };
}

/**
 * Generate random string
 */
export function generateRandomString(length: number = 16): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Validate claim number format
 */
export function isValidClaimNumber(claimNumber: string): boolean {
  return /^DME-\d{6}$/.test(claimNumber);
}

/**
 * Generate unique claim number
 */
export function generateClaimNumber(): string {
  const timestamp = Date.now().toString().slice(-6);
  return `DME-${timestamp}`;
}

/**
 * Check if user is provider (has NPI)
 */
export function isProvider(user: any): boolean {
  return !!user?.npi;
}

/**
 * Truncate string to max length
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + "...";
}

/**
 * Format file size to human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

/**
 * Check if file is allowed type
 */
export function isAllowedFileType(
  mimeType: string,
  allowedTypes: string[] = [
    "application/pdf",
    "image/jpeg",
    "image/png",
  ]
): boolean {
  return allowedTypes.includes(mimeType);
}

/**
 * Format phone number
 */
export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(
      6
    )}`;
  }
  return phone;
}

/**
 * Validate NPI (National Provider Identifier)
 */
export function isValidNPI(npi: string): boolean {
  // NPI should be 10 digits
  if (!/^\d{10}$/.test(npi)) return false;

  // Luhn algorithm validation (optional, simplified check)
  const digits = npi.split("").map(Number);
  let sum = 0;

  for (let i = 0; i < 9; i++) {
    let n = digits[i] * 2;
    if (n > 9) n = n - 9;
    sum += n;
  }

  const checkdigit = (10 - (sum % 10)) % 10;
  return checkdigit === digits[9];
}

/**
 * Estimate reading time in minutes
 */
export function estimateReadingTime(text: string): number {
  const wordsPerMinute = 200;
  const words = text.trim().split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
}
