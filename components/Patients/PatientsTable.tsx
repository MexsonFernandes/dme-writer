"use client";

import React from "react";
import Link from "next/link";
import { format, isValid, parseISO } from "date-fns";
import Button from "@/components/Common/Button";

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  sexAtBirth?: "M" | "F" | "OTHER" | null;
  phone?: string | null;
  claimsCount: number;
}

interface PatientsTableProps {
  patients: Patient[];
  isLoading?: boolean;
}

function formatDate(value: string): string {
  const date = parseISO(value);
  return isValid(date) ? format(date, "MMM d, yyyy") : "N/A";
}

export default function PatientsTable({ patients, isLoading = false }: PatientsTableProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border border-gray-300 border-t-blue-600" />
      </div>
    );
  }

  if (patients.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">No patients found</p>
        <Link href="/dashboard/patients/create">
          <Button>Add First Patient</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">DOB</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Sex</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Phone</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Claims</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => (
            <tr key={patient.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
              <td className="px-6 py-4 text-sm font-medium text-gray-900">
                {patient.lastName}, {patient.firstName}
              </td>
              <td className="px-6 py-4 text-sm text-gray-700">{formatDate(patient.dateOfBirth)}</td>
              <td className="px-6 py-4 text-sm text-gray-700">{patient.sexAtBirth || "N/A"}</td>
              <td className="px-6 py-4 text-sm text-gray-700">{patient.phone || "N/A"}</td>
              <td className="px-6 py-4 text-sm text-gray-700">{patient.claimsCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
