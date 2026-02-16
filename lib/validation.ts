import { z } from "zod";

/**
 * Validation schema for claim data
 */
export const ClaimDataSchema = z.object({
  // Patient Information
  patientName: z.string().min(2, "Patient name is required"),
  patientDob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  patientPhone: z.string().optional(),
  
  // Physician Information
  physicianName: z.string().min(2, "Physician name is required"),
  physicianNpi: z.string().regex(/^\d{10}$/, "NPI must be 10 digits"),
  physicianPhone: z.string().optional(),
  physicianLicense: z.string().optional(),

  // Equipment Information
  equipmentDescription: z.string().min(5, "Equipment description is required"),
  equipmentCptCode: z.string().regex(/^\d{5}$/, "CPT code must be 5 digits").optional(),
  equipmentQuantity: z.number().int().positive().optional(),

  // Clinical Information
  diagnosis: z.string().min(5, "Diagnosis is required"),
  icd10Code: z.string().optional(),
  clinicalJustification: z.string().optional(),

  // Frequency & Duration
  frequencyPerWeek: z.number().optional(),
  durationMonths: z.number().optional(),
  estimatedDurationYears: z.number().optional(),
});

export type ClaimData = z.infer<typeof ClaimDataSchema>;

/**
 * Validation error interface
 */
export interface ValidationError {
  field: string;
  message: string;
  severity: "error" | "warning";
}

/**
 * Validation result interface
 */
export interface ValidationResult {
  isValid: boolean;
  completionPercentage: number;
  completedFields: number;
  totalRequiredFields: number;
  errors: ValidationError[];
  warnings: ValidationError[];
}

/**
 * Validate claim data
 */
export function validateClaimData(data: any): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];
  let completedFields = 0;

  const requiredFields = [
    "patientName",
    "patientDob",
    "physicianName",
    "physicianNpi",
    "equipmentDescription",
    "diagnosis",
  ];

  const allFields = [
    "patientName",
    "patientDob",
    "physici anName",
    "physicianNpi",
    "equipmentDescription",
    "equipmentCptCode",
    "diagnosis",
    "clinicalJustification",
  ];

  // Check required fields
  for (const field of requiredFields) {
    if (data[field]) {
      completedFields++;

      // Validate specific field formats
      try {
        if (field === "physicianNpi") {
          if (!/^\d{10}$/.test(data[field])) {
            errors.push({
              field,
              message: "NPI must be exactly 10 digits",
              severity: "error",
            });
            completedFields--;
          }
        } else if (field === "patientDob") {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(data[field])) {
            errors.push({
              field,
              message: "Date of birth must be in YYYY-MM-DD format",
              severity: "error",
            });
            completedFields--;
          }
        }
      } catch (err) {
        errors.push({
          field,
          message: "Invalid value",
          severity: "error",
        });
        completedFields--;
      }
    }
  }

  // Check optional fields
  for (const field of allFields) {
    if (field in data && data[field]) {
      if (!requiredFields.includes(field)) {
        if (
          field === "equipmentCptCode" &&
          !/^\d{5}$/.test(data[field])
        ) {
          warnings.push({
            field,
            message: "CPT code should be 5 digits",
            severity: "warning",
          });
        }
      }
    }
  }

  // Add warnings for missing CPT code
  if (!data.equipmentCptCode) {
    warnings.push({
      field: "equipmentCptCode",
      message: "Could not extract CPT code from documents",
      severity: "warning",
    });
  }

  return {
    isValid: errors.length === 0,
    completionPercentage: Math.round(
      (completedFields / requiredFields.length) * 100
    ),
    completedFields,
    totalRequiredFields: requiredFields.length,
    errors,
    warnings,
  };
}
