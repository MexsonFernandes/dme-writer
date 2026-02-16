"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/Common/Button";
import PatientsTable from "@/components/Patients/PatientsTable";

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  sexAtBirth?: "M" | "F" | "OTHER" | null;
  phone?: string | null;
  claimsCount: number;
}

export default function PatientsPage() {
  const { token, isLoading: authLoading } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPatients = useCallback(async () => {
    if (!token) return;

    try {
      setIsLoading(true);
      setError("");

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
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading && token) {
      fetchPatients();
    } else if (!authLoading) {
      setIsLoading(false);
      setError("Not authenticated");
    }
  }, [token, authLoading, fetchPatients]);

  if (authLoading || isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-r-transparent" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div>
            <Link href="/dashboard" className="text-blue-600 hover:text-blue-700 inline-block mb-2">
              ← Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Patient Records</h1>
            <p className="text-gray-600 mt-1">Manage patient identity records for future claims</p>
          </div>
          <Link href="/dashboard/patients/create">
            <Button>+ New Patient</Button>
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow">
          <PatientsTable patients={patients} isLoading={isLoading} />
        </div>
      </div>
    </main>
  );
}
