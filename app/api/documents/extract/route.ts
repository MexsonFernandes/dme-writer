import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import {
  extractTextFromDocument,
  parseClaimDataFromText,
  scoreExtraction,
} from "@/lib/extraction";
import { apiError, apiResponse } from "@/lib/utils";
import { join } from "path";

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

    const { documentId } = await request.json();

    if (!documentId) {
      return NextResponse.json(apiError("Document ID is required", 400), {
        status: 400,
      });
    }

    // Get document and verify ownership
    const document = await db.document.findFirst({
      where: {
        id: documentId,
        claim: {
          userId: decoded.userId,
        },
      },
    });

    if (!document) {
      return NextResponse.json(apiError("Document not found", 404), {
        status: 404,
      });
    }

    // Update status to processing
    await db.document.update({
      where: { id: documentId },
      data: { extractionStatus: "PROCESSING" },
    });

    // Extract text from document
    try {
      const filePath = join(process.cwd(), "public", document.filePath);
      const extractedText = await extractTextFromDocument(
        filePath,
        document.mimeType || "application/pdf"
      );

      // Parse extracted text to identify claim data
      const extractedData = parseClaimDataFromText(extractedText);
      const extractionScore = scoreExtraction(extractedData);

      // Update document with extracted data
      await db.document.update({
        where: { id: documentId },
        data: {
          extractionStatus: "COMPLETED",
          extractedData: JSON.stringify(extractedData),
        },
      });

      // Get claim and aggregate all document data
      const claim = await db.claim.findUnique({
        where: { id: document.claimId },
        include: { documents: true },
      });

      // Combine extracted data from all documents
      const allDocumentData = (claim?.documents || []).reduce(
        (acc: any, doc: any) => ({
          ...acc,
          ...(doc.extractedData ? JSON.parse(doc.extractedData) : {}),
        }),
        {}
      );

      // Update claim with aggregated data
      if (Object.keys(allDocumentData).length > 0) {
        await db.claimData.upsert({
          where: { claimId: document.claimId },
          update: {
            patientName: allDocumentData.patientName,
            patientDob: allDocumentData.patientDob ? new Date(allDocumentData.patientDob) : undefined,
            patientGender: allDocumentData.patientGender,
            patientPhone: allDocumentData.patientPhone,
            patientAddress: allDocumentData.patientAddress,
            physicianName: allDocumentData.physicianName,
            physicianNpi: allDocumentData.physicianNpi,
            physicianPhone: allDocumentData.physicianPhone,
            physicianLicense: allDocumentData.physicianLicense,
            equipmentDescription: allDocumentData.equipmentDescription,
            equipmentCptCode: allDocumentData.equipmentCptCode,
            equipmentHcpcsCode: allDocumentData.equipmentHcpcsCode,
            diagnosisCode1: allDocumentData.diagnosisCode1,
            diagnosisCode2: allDocumentData.diagnosisCode2,
            diagnosisCode3: allDocumentData.diagnosisCode3,
            diagnosisDescription: allDocumentData.diagnosisDescription,
            relatedConditions: allDocumentData.relatedConditions,
            priorTreatments: allDocumentData.priorTreatments,
            clinicalMotivation: allDocumentData.clinicalMotivation,
            frequencyPerMonth: allDocumentData.frequencyPerMonth ? parseInt(allDocumentData.frequencyPerMonth) : undefined,
            durationInMonths: allDocumentData.durationInMonths ? parseInt(allDocumentData.durationInMonths) : undefined,
            medicalNecessitySummary: allDocumentData.medicalNecessitySummary,
          },
          create: {
            claimId: document.claimId,
            patientName: allDocumentData.patientName,
            patientDob: allDocumentData.patientDob ? new Date(allDocumentData.patientDob) : undefined,
            patientGender: allDocumentData.patientGender,
            patientPhone: allDocumentData.patientPhone,
            patientAddress: allDocumentData.patientAddress,
            physicianName: allDocumentData.physicianName,
            physicianNpi: allDocumentData.physicianNpi,
            physicianPhone: allDocumentData.physicianPhone,
            physicianLicense: allDocumentData.physicianLicense,
            equipmentDescription: allDocumentData.equipmentDescription,
            equipmentCptCode: allDocumentData.equipmentCptCode,
            equipmentHcpcsCode: allDocumentData.equipmentHcpcsCode,
            diagnosisCode1: allDocumentData.diagnosisCode1,
            diagnosisCode2: allDocumentData.diagnosisCode2,
            diagnosisCode3: allDocumentData.diagnosisCode3,
            diagnosisDescription: allDocumentData.diagnosisDescription,
            relatedConditions: allDocumentData.relatedConditions,
            priorTreatments: allDocumentData.priorTreatments,
            clinicalMotivation: allDocumentData.clinicalMotivation,
            frequencyPerMonth: allDocumentData.frequencyPerMonth ? parseInt(allDocumentData.frequencyPerMonth) : undefined,
            durationInMonths: allDocumentData.durationInMonths ? parseInt(allDocumentData.durationInMonths) : undefined,
            medicalNecessitySummary: allDocumentData.medicalNecessitySummary,
          },
        });
      }

      return NextResponse.json(
        apiResponse(
          {
            documentId,
            extractionStatus: "COMPLETED",
            extractedData,
            extractionScore,
            message: "Extraction completed successfully",
          },
          200
        ),
        { status: 200 }
      );
    } catch (extractError) {
      console.error("Extraction error:", extractError);

      // Mark as failed
      await db.document.update({
        where: { id: documentId },
        data: { extractionStatus: "FAILED" },
      });

      return NextResponse.json(
        apiError(
          extractError instanceof Error
            ? extractError.message
            : "Extraction failed"
        ),
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Extract endpoint error:", error);
    return NextResponse.json(
      apiError("Failed to process extraction request"),
      { status: 500 }
    );
  }
}
