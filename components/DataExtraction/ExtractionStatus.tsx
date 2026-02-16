"use client";

import React from "react";
import { format } from "date-fns";
import Button from "@/components/Common/Button";

interface Document {
  id: string;
  fileName: string;
  extractionStatus: "pending" | "processing" | "completed" | "failed";
  extractionConfidence?: number;
  createdAt: string;
}

interface ExtractionStatusProps {
  documents: Document[];
  overallStatus: "pending" | "processing" | "completed" | "failed";
  onRetryExtraction?: (documentId: string) => Promise<void>;
  isLoading?: boolean;
}

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case "completed":
      return (
        <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
            clipRule="evenodd"
          />
        </svg>
      );
    case "processing":
      return (
        <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      );
    case "failed":
      return (
        <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
      );
    default:
      return (
        <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
      );
  }
};

const getStatusLabel = (status: string): string => {
  return status.charAt(0).toUpperCase() + status.slice(1);
};

const getProgressColor = (status: string): string => {
  switch (status) {
    case "completed":
      return "bg-green-600";
    case "processing":
      return "bg-blue-600";
    case "failed":
      return "bg-red-600";
    default:
      return "bg-gray-300";
  }
};

export default function ExtractionStatus({
  documents,
  overallStatus,
  onRetryExtraction,
  isLoading = false,
}: ExtractionStatusProps) {
  const [retrying, setRetrying] = React.useState<string | null>(null);

  const completedCount = documents.filter(
    (d) => d.extractionStatus === "completed"
  ).length;
  const overallProgress = Math.round((completedCount / documents.length) * 100);

  const handleRetry = async (documentId: string) => {
    if (!onRetryExtraction) return;

    try {
      setRetrying(documentId);
      await onRetryExtraction(documentId);
    } catch (error) {
      console.error("Retry error:", error);
      alert("Failed to retry extraction");
    } finally {
      setRetrying(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">
            Overall Extraction Progress
          </h3>
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl font-bold text-gray-900">
              {overallProgress}%
            </span>
            <span className="text-sm text-gray-600">
              {completedCount} of {documents.length} documents
            </span>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${getProgressColor(
              overallStatus
            )}`}
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      {/* Document List */}
      <div className="bg-white rounded-lg border border-gray-200 divide-y">
        {documents.map((doc) => (
          <div key={doc.id} className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <StatusIcon status={doc.extractionStatus} />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 truncate">
                    {doc.fileName}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {getStatusLabel(doc.extractionStatus)}
                    {doc.extractionConfidence && (
                      <> • Confidence: {doc.extractionConfidence}%</>
                    )}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {format(new Date(doc.createdAt), "MMM d, yyyy HH:mm")}
                  </p>
                </div>
              </div>

              {doc.extractionStatus === "failed" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRetry(doc.id)}
                  loading={retrying === doc.id}
                  disabled={isLoading}
                >
                  Retry
                </Button>
              )}
            </div>

            {doc.extractionStatus === "processing" && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-blue-600 h-full animate-pulse"
                    style={{ width: "60%" }}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {documents.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No documents to extract</p>
        </div>
      )}
    </div>
  );
}
