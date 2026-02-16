import * as pdfParseModule from "pdf-parse";
import Tesseract from "tesseract.js";

const pdfParse = (pdfParseModule as any).default || pdfParseModule;

/**
 * Extract text from PDF file
 */
export async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    const fs = await import("fs");
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    console.error("PDF extraction error:", error);
    throw new Error("Failed to extract text from PDF");
  }
}

/**
 * Extract text from image using OCR
 */
export async function extractTextFromImage(filePath: string): Promise<string> {
  try {
    const result = await Tesseract.recognize(filePath, "eng");
    return result.data.text;
  } catch (error) {
    console.error("OCR error:", error);
    throw new Error("Failed to extract text from image");
  }
}

/**
 * Extract text based on file type
 */
export async function extractTextFromDocument(
  filePath: string,
  mimeType: string
): Promise<string> {
  if (mimeType === "application/pdf") {
    return extractTextFromPDF(filePath);
  } else if (mimeType.startsWith("image/")) {
    return extractTextFromImage(filePath);
  } else {
    throw new Error("Unsupported file type");
  }
}

/**
 * Parse extracted text to identify claim data
 */
export function parseClaimDataFromText(text: string): Partial<any> {
  // Basic pattern matching for common claim fields
  const data: any = {};

  // Patient Name - look for common patterns
  const patientNameMatch = text.match(
    /(?:patient|name|patient name)[:\s]*([A-Z][a-z]+ [A-Z][a-z]+)/i
  );
  if (patientNameMatch) {
    data.patientName = patientNameMatch[1];
  }

  // Date of Birth - look for date patterns
  const dobMatch = text.match(
    /(?:dob|date of birth|born)[:\s]*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/i
  );
  if (dobMatch) {
    data.patientDob = dobMatch[1];
  }

  // Physician Name
  const physicianMatch = text.match(
    /(?:physician|doctor|dr\.?)[:\s]*([A-Z][a-z]+ [A-Z][a-z]+)/i
  );
  if (physicianMatch) {
    data.physicianName = physicianMatch[1];
  }

  // Diagnosis
  const diagnosisMatch = text.match(
    /(?:diagnosis|dx|medical condition)[:\s]*([^\n]+)/i
  );
  if (diagnosisMatch) {
    data.diagnosis = diagnosisMatch[1].trim();
  }

  // Equipment
  const equipmentMatch = text.match(
    /(?:equipment|device|product)[:\s]*([^\n]+)/i
  );
  if (equipmentMatch) {
    data.equipmentDescription = equipmentMatch[1].trim();
  }

  // NPI
  const npiMatch = text.match(/npi[:\s]*(\d{10})/i);
  if (npiMatch) {
    data.physicianNpi = npiMatch[1];
  }

  // CPT Code
  const cptMatch = text.match(/cpt[:\s]*(\d{5})/i);
  if (cptMatch) {
    data.equipmentCptCode = cptMatch[1];
  }

  return data;
}

/**
 * Score extraction quality (0-100)
 */
export function scoreExtraction(extractedData: any): number {
  const requiredFields = [
    "patientName",
    "patientDob",
    "physicianName",
    "diagnosis",
    "equipmentDescription",
  ];

  const filledFields = requiredFields.filter((field) => extractedData[field]);
  return Math.round((filledFields.length / requiredFields.length) * 100);
}
