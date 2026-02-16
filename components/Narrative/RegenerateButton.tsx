"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/Common/Button";

interface RegenerateButtonProps {
  claimId: string;
  onRegenerateStart?: () => void;
  onRegenerateComplete?: (narrative: any) => void;
}

export default function RegenerateButton({
  claimId,
  onRegenerateStart,
  onRegenerateComplete,
}: RegenerateButtonProps) {
  const { token } = useAuth();
  const [showModal, setShowModal] = React.useState(false);
  const [instructions, setInstructions] = React.useState("");
  const [focusAreas, setFocusAreas] = React.useState<string[]>([]);
  const [generating, setGenerating] = React.useState(false);

  const focusAreaOptions = [
    { id: "clinical_necessity", label: "Clinical Necessity" },
    { id: "denial_prevention", label: "Denial Prevention" },
    { id: "cost_benefit", label: "Cost-Benefit Analysis" },
    { id: "patient_safety", label: "Patient Safety Impact" },
  ];

  const toggleFocusArea = (id: string) => {
    setFocusAreas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRegenerate = async () => {
    if (!token) return;

    try {
      setGenerating(true);
      onRegenerateStart?.();

      const response = await fetch("/api/narratives/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          claimId,
          tone: "professional",
          focusAreas: focusAreas.length > 0 ? focusAreas : undefined,
          instructions,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to regenerate narrative");
      }

      const data = await response.json();
      onRegenerateComplete?.(data.data);
      setShowModal(false);
      setInstructions("");
      setFocusAreas([]);
    } catch (error) {
      console.error("Regenerate error:", error);
      alert("Failed to regenerate narrative");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      <Button onClick={() => setShowModal(true)}>
        Regenerate Narrative
      </Button>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            {/* Header */}
            <div className="border-b border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900">
                Regenerate Narrative
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Adjust the narrative generation with specific instructions and focus areas
              </p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
              {/* Focus Areas */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Focus Areas (Optional)
                </label>
                <div className="space-y-2">
                  {focusAreaOptions.map((option) => (
                    <label
                      key={option.id}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={focusAreas.includes(option.id)}
                        onChange={() => toggleFocusArea(option.id)}
                        disabled={generating}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Instructions (Optional)
                </label>
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  disabled={generating}
                  placeholder="e.g., 'Emphasize patient safety concerns' or 'Focus on recent medical evidence'"
                  className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {instructions.length}/200 characters
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 p-6 flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowModal(false)}
                disabled={generating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleRegenerate}
                loading={generating}
              >
                Regenerate
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
