import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getDB } from "@/lib/db";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";
import { apiError, apiResponse } from "@/lib/utils";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
});

/**
 * Generate narrative using Claude AI
 */
async function generateNarrativeWithClaude(
  claimData: any,
  tone: string = "professional",
  focusAreas: string[] = []
): Promise<{ content: string; tokenUsage: any }> {
  const focusAreaText =
    focusAreas.length > 0
      ? `Focus on these areas: ${focusAreas.join(", ")}.`
      : "";

  const prompt = `You are a medical necessity documentation specialist. Generate a professional medical necessity narrative for a DME (Durable Medical Equipment) claim based on the provided patient and clinical information.

Patient Information:
- Name: ${claimData.patientName || "Not provided"}
- DOB: ${claimData.patientDob || "Not provided"}
- Diagnosis: ${claimData.diagnosis || "Not provided"}

Equipment Details:
- Equipment: ${claimData.equipmentDescription || "Not provided"}
- CPT Code: ${claimData.equipmentCptCode || "Not provided"}
- Quantity: ${claimData.equipmentQuantity || "1"}
- Frequency: ${claimData.frequencyPerWeek || "As needed"} per week

Physician Information:
- Name: ${claimData.physicianName || "Not provided"}
- NPI: ${claimData.physicianNpi || "Not provided"}

Clinical Justification:
${claimData.clinicalJustification || "Use clinical best practices for this equipment and diagnosis"}

${focusAreaText}

Write a compelling,professional medical necessity narrative (3-5 paragraphs) that:
1. Establishes the patient's medical condition and clinical necessity
2. Explains why this specific equipment is medically necessary
3. Addresses denial prevention points
4. Maintains a professional, clinical tone (${tone})
5. Uses appropriate medical terminology
6. Supports the need for the equipment duration and frequency

Generate only the narrative text without any headers or labels.`;

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const narrativeContent =
    response.content[0].type === "text" ? response.content[0].text : "";

  return {
    content: narrativeContent,
    tokenUsage: {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      totalTokens: response.usage.input_tokens + response.usage.output_tokens,
    },
  };
}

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

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        apiError("AI service not configured"),
        { status: 500 }
      );
    }

    const { claimId, tone = "professional", focusAreas = [] } =
      await request.json();

    if (!claimId) {
      return NextResponse.json(apiError("Claim ID is required", 400), {
        status: 400,
      });
    }

    // Get claim and verify ownership
    const claim = await db.claim.findFirst({
      where: {
        id: claimId,
        userId: decoded.userId,
      },
      include: {
        claimData: true,
      },
    });

    if (!claim) {
      return NextResponse.json(apiError("Claim not found", 404), {
        status: 404,
      });
    }

    const claimData = claim.claimData || {};

    try {
      // Generate narrative with Claude
      const { content, tokenUsage } = await generateNarrativeWithClaude(
        claimData,
        tone,
        focusAreas
      );

      // Get current version count
      const existingNarratives = await db.narrative.findMany({
        where: { claimId },
      });
      const version = existingNarratives.length + 1;

      // Save narrative to database
      const narrative = await db.narrative.create({
        data: {
          claimId,
          version,
          content,
          tokenUsage: tokenUsage as any,
        },
      });

      return NextResponse.json(
        apiResponse(
          {
            narrativeId: narrative.id,
            claimId,
            version,
            content,
            generationStatus: narrative.generationStatus,
            tokenUsage,
            generatedAt: new Date().toISOString(),
          },
          201
        ),
        { status: 201 }
      );
    } catch (aiError) {
      console.error("Claude AI error:", aiError);
      return NextResponse.json(
        apiError(
          aiError instanceof Error
            ? aiError.message
            : "Failed to generate narrative"
        ),
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Narrative generation error:", error);
    return NextResponse.json(
      apiError("Failed to generate narrative"),
      { status: 500 }
    );
  }
}
