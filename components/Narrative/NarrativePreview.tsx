"use client";

import React from "react";
import { format } from "date-fns";
import Button from "@/components/Common/Button";

interface NarrativePreviewProps {
  content: string;
  version: number;
  generatedAt: Date;
  onClose?: () => void;
  onPrint?: () => void;
  onDownload?: () => void;
}

export default function NarrativePreview({
  content,
  version,
  generatedAt,
  onClose,
  onPrint,
  onDownload,
}: NarrativePreviewProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Copy error:", error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Medical Necessity Narrative
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Version {version} • Generated {format(generatedAt, "MMM d, yyyy HH:mm")}
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="prose prose-sm max-w-none">
          <div className="text-gray-800 leading-relaxed whitespace-pre-wrap text-base">
            {content}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="border-t border-gray-200 p-6 bg-gray-50 flex gap-2 flex-wrap">
        <Button
          size="sm"
          variant="outline"
          onClick={handleCopy}
        >
          {copied ? "Copied!" : "Copy to Clipboard"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={handlePrint}
        >
          Print
        </Button>
        {onDownload && (
          <Button
            size="sm"
            variant="outline"
            onClick={onDownload}
          >
            Download
          </Button>
        )}
        {onClose && (
          <Button
            size="sm"
            variant="outline"
            onClick={onClose}
          >
            Close
          </Button>
        )}
      </div>
    </div>
  );
}
