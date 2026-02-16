"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ClaimForm from "@/components/Claims/ClaimForm";

interface Patient {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
}

export default function CreateClaimPage() {
  const router = useRouter();
  const { token, isLoading: authLoading } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchPatients = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch("/api/patients", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch patients");
      }

      const data = await response.json();
      setPatients(data.data.patients || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch patients");
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading && token) {
      fetchPatients();
    }
  }, [token, authLoading, fetchPatients]);

  const handleCreateClaim = async (data: { title: string; patientId: string }) => {
    if (!token) {
      setError("Not authenticated");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/claims", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: data.title,
          patientId: data.patientId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create claim");
      }

      const result = await response.json();
      router.push(`/dashboard/claims/${result.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create claim");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Create New Claim</h1>
            <p className="text-gray-600 mt-2">
              Start a new DME claim. You&apos;ll add documents and information in the next steps.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded">
              {error}
            </div>
          )}

          <ClaimForm
            patients={patients}
            onSubmit={handleCreateClaim}
            isLoading={isLoading}
            submitLabel="Create Claim"
          />
        </div>
      </div>
    </main>
  );
}
