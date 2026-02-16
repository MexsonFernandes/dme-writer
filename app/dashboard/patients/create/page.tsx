"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import PatientForm from "@/components/Patients/PatientForm";

interface PatientIdentityFormData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  sexAtBirth: "" | "M" | "F" | "OTHER";
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
}

export default function CreatePatientPage() {
  const router = useRouter();
  const { token } = useAuth();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleCreatePatient = async (data: PatientIdentityFormData) => {
    if (!token) {
      setError("Not authenticated");
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const response = await fetch("/api/patients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error || "Failed to create patient");
      }

      router.push("/dashboard/patients");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create patient");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow p-6 sm:p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">New Patient</h1>
          <p className="text-gray-600 mb-6">
            Create a patient identity record so multiple claims can be tied to the same patient.
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded">
              {error}
            </div>
          )}

          <PatientForm
            onSubmit={handleCreatePatient}
            isLoading={isLoading}
            submitLabel="Create Patient Record"
          />
        </div>
      </div>
    </main>
  );
}
