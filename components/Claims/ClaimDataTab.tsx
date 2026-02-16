"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import ExtractionStatus from "@/components/DataExtraction/ExtractionStatus";
import ValidationErrors from "@/components/DataExtraction/ValidationErrors";
import NarrativeEditor from "@/components/Narrative/NarrativeEditor";
import NarrativePreview from "@/components/Narrative/NarrativePreview";
import RegenerateButton from "@/components/Narrative/RegenerateButton";
import Button from "@/components/Common/Button";

interface Document {
  id: string;
  fileName: string;
  extractionStatus: "pending" | "processing" | "completed" | "failed";
  extractionConfidence?: number;
  createdAt: string;
}

interface ValidationError {
  field: string;
  message: string;
  severity: "error" | "warning";
}

interface ClaimDataTabProps {
  claimId: string;
  documents: Document[];
  onDocumentsUpdate?: () => void;
}

type TabType = "extraction" | "data" | "validation" | "narrative";
type NarrativeViewMode = "preview" | "editor";

export default function ClaimDataTab({
  claimId,
  documents,
  onDocumentsUpdate,
}: ClaimDataTabProps) {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("extraction");
  const [narrativeViewMode, setNarrativeViewMode] = useState<NarrativeViewMode>("preview");
  const [isLoading, setIsLoading] = useState(false);

  // State management
  const [documentList, setDocumentList] = useState(documents);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [narrative, setNarrative] = useState<any>(null);
  const [claimData, setClaimData] = useState<any>(null);

  // Load validation and narrative on mount
  useEffect(() => {
    fetchValidation();
    fetchNarrative();
  }, [claimId]);

  const fetchValidation = async () => {
    if (!token || !claimId) return;
    try {
      const response = await fetch("/api/validation/check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ claimId }),
      });

      if (response.ok) {
        const data = await response.json();
        setValidationResult(data.data);
      }
    } catch (error) {
      console.error("Validation fetch error:", error);
    }
  };

  const fetchNarrative = async () => {
    if (!token || !claimId) return;
    try {
      // Get the latest narrative
      const response = await fetch(`/api/narratives?claimId=${claimId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.data && data.data.length > 0) {
          setNarrative(data.data[0]); // Get most recent
        }
      }
    } catch (error) {
      console.error("Narrative fetch error:", error);
    }
  };

  const handleExtractDocument = async (documentId: string) => {
    if (!token) return;

    try {
      setIsLoading(true);
      const response = await fetch("/api/documents/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ documentId }),
      });

      if (!response.ok) {
        throw new Error("Extraction failed");
      }

      const data = await response.json();

      // Update document in list
      setDocumentList((prev) =>
        prev.map((doc) =>
          doc.id === documentId
            ? {
                ...doc,
                extractionStatus: data.data.extractionStatus,
                extractionConfidence: data.data.extractionScore,
              }
            : doc
        )
      );

      // Refresh validation
      fetchValidation();
    } catch (error) {
      console.error("Extract error:", error);
      alert("Failed to extract document");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateNarrative = async () => {
    if (!token || !claimId) return;

    try {
      setIsLoading(true);
      const response = await fetch("/api/narratives/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          claimId,
          tone: "professional",
          focusAreas: ["clinical_necessity", "denial_prevention"],
        }),
      });

      if (!response.ok) {
        throw new Error("Narrative generation failed");
      }

      const data = await response.json();
      setNarrative(data.data);
      setActiveTab("narrative");
    } catch (error) {
      console.error("Generation error:", error);
      alert("Failed to generate narrative");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveNarrative = async (content: string) => {
    if (!token || !narrative?.id) return;

    try {
      const response = await fetch(`/api/narratives/${narrative.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        throw new Error("Save failed");
      }

      const data = await response.json();
      setNarrative({ ...narrative, content: data.data.content });
      setNarrativeViewMode("preview");
    } catch (error) {
      console.error("Save error:", error);
      throw error;
    }
  };

  const overallStatus =
    documentList.length === 0
      ? "pending"
      : documentList.every((d) => d.extractionStatus === "completed")
      ? "completed"
      : documentList.some((d) => d.extractionStatus === "processing")
      ? "processing"
      : "failed";

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab("extraction")}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "extraction"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            Document Extraction
          </button>
          <button
            onClick={() => setActiveTab("validation")}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "validation"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            Data Validation
          </button>
          <button
            onClick={() => setActiveTab("narrative")}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "narrative"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            Narrative
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "extraction" && (
          <div className="space-y-4">
            <ExtractionStatus
              documents={documentList}
              overallStatus={overallStatus}
              onRetryExtraction={handleExtractDocument}
              isLoading={isLoading}
            />
            <Button
              onClick={handleGenerateNarrative}
              disabled={isLoading || overallStatus === "pending"}
            >
              {narrative ? "Regenerate" : "Generate"} Medical Narrative
            </Button>
          </div>
        )}

        {activeTab === "validation" && validationResult && (
          <ValidationErrors
            completionPercentage={validationResult.completionPercentage}
            errors={validationResult.errors || []}
            warnings={validationResult.warnings || []}
          />
        )}

        {activeTab === "narrative" && (
          <div className="space-y-4">
            {narrative ? (
              <>
                {narrativeViewMode === "preview" ? (
                  <>
                    <NarrativePreview
                      content={narrative.content}
                      version={narrative.version}
                      generatedAt={new Date(narrative.createdAt)}
                      onClose={() => {}}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => setNarrativeViewMode("editor")}
                      >
                        Edit Narrative
                      </Button>
                      <RegenerateButton
                        claimId={claimId}
                        onRegenerateComplete={(newNarrative) => {
                          setNarrative(newNarrative);
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <NarrativeEditor
                    initialContent={narrative.content}
                    isLoading={isLoading}
                    onSave={handleSaveNarrative}
                    onCancel={() => setNarrativeViewMode("preview")}
                  />
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 mb-4">
                  No narrative generated yet. Generate one from the Document Extraction tab.
                </p>
                <Button onClick={handleGenerateNarrative} loading={isLoading}>
                  Generate Narrative
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
