"use client";

import React from "react";
import { format } from "date-fns";
import Button from "@/components/Common/Button";
import { PATIENT_RECORD_INTAKE_TYPES } from "@/lib/patientRecordIntake";

interface Document {
  id: string;
  claimId: string;
  fileName: string;
  fileType: string;
  documentIntakeType?: string | null;
  fileSize: number;
  filePath: string;
  extractionStatus: string;
  createdAt: string;
}

interface DocumentListProps {
  documents: Document[];
  isLoading?: boolean;
  onDeleteDocument?: (documentId: string) => Promise<void>;
  onViewDocument?: (document: Document) => void;
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

const intakeTypeLabelMap: Record<string, string> = PATIENT_RECORD_INTAKE_TYPES.reduce(
  (acc, item) => {
    acc[item.key] = item.label;
    return acc;
  },
  {} as Record<string, string>
);

const getIntakeTypeLabel = (type?: string | null): string => {
  if (!type) return "N/A";
  return intakeTypeLabelMap[type] || type;
};

const getExtractionStatusBadge = (status: string) => {
  const statusClasses: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    processing: "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
    failed: "bg-red-100 text-red-800",
  };

  return (
    <span
      className={`text-xs font-medium px-2 py-1 rounded ${
        statusClasses[status] || statusClasses.pending
      }`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default function DocumentList({
  documents,
  isLoading = false,
  onDeleteDocument,
  onViewDocument,
}: DocumentListProps) {
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!onDeleteDocument) return;

    if (!window.confirm("Are you sure you want to delete this document?")) {
      return;
    }

    try {
      setDeletingId(id);
      await onDeleteDocument(id);
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete document");
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border border-gray-300 border-t-blue-600"></div>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No documents uploaded yet</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              File Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Type
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Size
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Uploaded
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {documents.map((doc) => (
            <tr key={doc.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                <a
                  href={doc.filePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 truncate block"
                  title={doc.fileName}
                >
                  {doc.fileName}
                </a>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">
                {getIntakeTypeLabel(doc.documentIntakeType)}
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">
                {formatFileSize(doc.fileSize)}
              </td>
              <td className="px-6 py-4 text-sm">
                {getExtractionStatusBadge(doc.extractionStatus)}
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">
                {format(new Date(doc.createdAt), "MMM d, yyyy")}
              </td>
              <td className="px-6 py-4 text-sm space-x-2 flex">
                <Button
                  onClick={() => onViewDocument?.(doc)}
                  variant="outline"
                  size="sm"
                >
                  View
                </Button>
                <Button
                  onClick={() => handleDelete(doc.id)}
                  variant="danger"
                  size="sm"
                  disabled={deletingId === doc.id}
                >
                  {deletingId === doc.id ? "Deleting..." : "Delete"}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
