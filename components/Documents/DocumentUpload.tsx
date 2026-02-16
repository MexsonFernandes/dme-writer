"use client";

import React, { useCallback, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { PATIENT_RECORD_INTAKE_TYPES } from "@/lib/patientRecordIntake";

interface UploadedDocument {
  id: string;
  claimId: string;
  fileName: string;
  fileType: string;
  documentIntakeType?: string | null;
  fileSize: number | string;
  uploadedAt: string;
  extractionStatus: string;
}

interface DocumentUploadProps {
  claimId: string;
  onUploadSuccess?: (document: UploadedDocument) => void;
  onUploadError?: (error: Error) => void;
  isLoading?: boolean;
}

export default function DocumentUpload({
  claimId,
  onUploadSuccess,
  onUploadError,
  isLoading = false,
}: DocumentUploadProps) {
  const { token } = useAuth();
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [selectedIntakeType, setSelectedIntakeType] = useState<string>(
    PATIENT_RECORD_INTAKE_TYPES[0]?.key || ""
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const uploadFile = useCallback(async (file: File) => {
    if (!token) {
      const error = new Error("Not authenticated");
      onUploadError?.(error);
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("claimId", claimId);
      formData.append("documentIntakeType", selectedIntakeType);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev === null) return 20;
          if (prev < 90) return prev + 10;
          return prev;
        });
      }, 200);

      const response = await fetch("/api/documents/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Upload failed");
      }

      setUploadProgress(100);
      const data = await response.json();
      
      onUploadSuccess?.(data.data);
      setUploadProgress(null);
    } catch (error) {
      console.error("Upload error:", error);
      onUploadError?.(error instanceof Error ? error : new Error("Upload failed"));
      setUploadProgress(null);
    } finally {
      setUploading(false);
    }
  }, [claimId, onUploadError, onUploadSuccess, selectedIntakeType, token]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      uploadFile(files[0]);
    }
  }, [uploadFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      uploadFile(files[0]);
    }
  }, [uploadFile]);

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Document Type
        </label>
        <select
          value={selectedIntakeType}
          onChange={(e) => setSelectedIntakeType(e.target.value)}
          disabled={uploading || isLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {PATIENT_RECORD_INTAKE_TYPES.map((type) => (
            <option key={type.key} value={type.key}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 transition-colors ${
          isDragging
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 bg-gray-50"
        } ${uploading || isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <div className="text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>

          <p className="mt-2 text-sm font-medium text-gray-900">
            Drag and drop your file here
          </p>
          <p className="mt-1 text-sm text-gray-500">or</p>

          <label className="mt-2 inline-block">
            <span className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
              Browse files
            </span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileSelect}
              disabled={uploading || isLoading}
              className="hidden"
            />
          </label>

          <p className="mt-2 text-xs text-gray-500">
            PDF, JPEG, or PNG (max 10MB)
          </p>
        </div>
      </div>

      {uploadProgress !== null && (
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Uploading...</span>
            <span className="text-gray-500">{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-lg h-2 overflow-hidden">
            <div
              className="bg-blue-600 h-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {uploading && (
        <p className="text-sm text-gray-600 text-center">
          Uploading document...
        </p>
      )}
    </div>
  );
}
