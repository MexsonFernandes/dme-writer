"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import type { ClaimStatus } from "@prisma/client";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Button from "@/components/Common/Button";
import StatusBadge from "@/components/Common/StatusBadge";
import DocumentUpload from "@/components/Documents/DocumentUpload";
import DocumentList from "@/components/Documents/DocumentList";
import ClaimDataTab from "@/components/Claims/ClaimDataTab";
import { format, isValid, parseISO } from "date-fns";

interface Claim {
  id: string;
  claimNumber: string;
  title: string;
  status: ClaimStatus;
  createdAt: string | null | undefined;
  updatedAt: string | null | undefined;
}

interface Document {
  id: string;
  claimId: string;
  fileName: string;
  fileType: string;
  documentIntakeType?: string | null;
  fileSize: number | string;
  filePath: string;
  extractionStatus: "pending" | "processing" | "completed" | "failed";
  extractionConfidence?: number;
  createdAt: string;
}

interface DocumentApiPayload {
  id: string;
  claimId: string;
  fileName: string;
  fileType?: string;
  documentIntakeType?: string | null;
  fileSize?: number | string;
  filePath: string;
  extractionStatus?: string;
  extractionConfidence?: number;
  createdAt?: string;
  uploadedAt?: string;
}

function formatSafeDate(value: unknown): string {
  if (value === null || value === undefined) return "N/A";

  if (value instanceof Date) {
    return isValid(value) ? format(value, "MMM d, yyyy") : "N/A";
  }

  if (typeof value === "number") {
    const numericDate = new Date(value);
    return isValid(numericDate) ? format(numericDate, "MMM d, yyyy") : "N/A";
  }

  if (typeof value === "string") {
    if (!value.trim()) return "N/A";
    const parsed = parseISO(value);
    if (isValid(parsed)) return format(parsed, "MMM d, yyyy");

    const fallback = new Date(value);
    return isValid(fallback) ? format(fallback, "MMM d, yyyy") : "N/A";
  }

  return "N/A";
}

export default function ClaimDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const asyncParams = React.use(params);
  const router = useRouter();
  const { token, isLoading: authLoading } = useAuth();
  const [claim, setClaim] = useState<Claim | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");

  const normalizeExtractionStatus = (status: string): "pending" | "processing" | "completed" | "failed" => {
    const normalized = status?.toLowerCase();
    if (normalized === "pending" || normalized === "processing" || normalized === "completed" || normalized === "failed") {
      return normalized;
    }
    return "pending";
  };

  const normalizeDocument = (doc: DocumentApiPayload): Document => ({
    id: doc.id,
    claimId: doc.claimId,
    fileName: doc.fileName,
    fileType: doc.fileType || "PATIENT_RECORD",
    documentIntakeType: doc.documentIntakeType || null,
    fileSize: doc.fileSize ?? 0,
    filePath: doc.filePath,
    extractionStatus: normalizeExtractionStatus(doc.extractionStatus || "pending"),
    extractionConfidence: doc.extractionConfidence,
    createdAt: doc.createdAt || doc.uploadedAt || new Date().toISOString(),
  });

  useEffect(() => {
    if (!authLoading && token && asyncParams.id) {
      fetchClaim();
      fetchDocuments();
    }
  }, [token, authLoading, asyncParams.id]);

  const fetchDocuments = async () => {
    if (!token || !asyncParams.id) return;

    try {
      const response = await fetch(`/api/documents?claimId=${asyncParams.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || "Failed to fetch documents");
      }

      const data = await response.json();
      const docs = (data.data.documents || []) as DocumentApiPayload[];
      setDocuments(docs.map(normalizeDocument));
    } catch (err) {
      console.error("Failed to fetch documents:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch documents");
    }
  };

  const fetchClaim = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await fetch(`/api/claims/${asyncParams.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch claim");
      }

      const data = await response.json();
      setClaim(data.data);
      setEditTitle(data.data.title);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch claim");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateTitle = async () => {
    if (!token || !claim) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/claims/${claim.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editTitle,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update claim");
      }

      const data = await response.json();
      setClaim(data.data);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update claim");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !claim) return;

    if (!window.confirm("Delete this claim? This cannot be undone.")) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch(`/api/claims/${claim.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete claim");
      }

      router.push("/dashboard/claims");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete claim");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadSuccess = (document: DocumentApiPayload) => {
    setDocuments((prev) => [normalizeDocument(document), ...prev]);
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!token) return;

    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete document");
      }

      setDocuments(documents.filter((doc) => doc.id !== documentId));
    } catch (err) {
      throw err;
    }
  };

  if (authLoading || isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-r-transparent" />
      </main>
    );
  }

  if (!claim) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <p className="text-gray-700 mb-4">Claim not found</p>
            <Link href="/dashboard/claims">
              <Button>Back to Claims</Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-4 mb-4">
            <Link href="/dashboard" className="text-blue-600 hover:text-blue-700 inline-block">
              ← Back to Dashboard
            </Link>
            <Link href="/dashboard/claims" className="text-blue-600 hover:text-blue-700 inline-block">
              ← Back to Claims
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mt-2">Claim {claim.claimNumber}</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Section */}
          <div className="lg:col-span-2">
            {/* Info Card */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex justify-between items-start mb-6 pb-6 border-b">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex-1">
                      {isEditing ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={handleUpdateTitle} loading={isLoading}>
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setIsEditing(false);
                                setEditTitle(claim.title);
                              }}
                              disabled={isLoading}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <h2 className="text-2xl font-bold text-gray-900">{claim.title}</h2>
                      )}
                    </div>
                  </div>
                </div>
                {!isEditing && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit Title
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <div className="mt-2">
                    <StatusBadge status={claim.status} />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Created</p>
                  <p className="mt-2 font-medium text-gray-900">
                    {formatSafeDate(claim.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Last Updated</p>
                  <p className="mt-2 font-medium text-gray-900">
                    {formatSafeDate(claim.updatedAt)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Claim Number</p>
                  <p className="mt-2 font-medium text-gray-900 font-mono">{claim.claimNumber}</p>
                </div>
              </div>
            </div>

            {/* Sections */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Documents & Data</h3>
                <div className="space-y-6">
                  <DocumentUpload
                    claimId={claim.id}
                    onUploadSuccess={handleUploadSuccess}
                  />
                  <DocumentList
                    documents={documents}
                    onDeleteDocument={handleDeleteDocument}
                  />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <ClaimDataTab
                  claimId={claim.id}
                  documents={documents}
                />
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Actions</h3>
              <div className="space-y-3">
                <Button variant="secondary" fullWidth disabled>
                  Export as PDF
                </Button>
                <Button variant="secondary" fullWidth disabled>
                  Submit Claim
                </Button>
                <Button
                  variant="danger"
                  fullWidth
                  onClick={handleDelete}
                  loading={isLoading}
                >
                  Delete Claim
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
