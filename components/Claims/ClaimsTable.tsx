"use client";

import React from "react";
import Link from "next/link";
import { format, isValid, parseISO } from "date-fns";
import Button from "@/components/Common/Button";
import StatusBadge from "@/components/Common/StatusBadge";
import { ClaimStatus } from "@prisma/client";

interface Claim {
  id: string;
  claimNumber: string;
  title: string;
  status: ClaimStatus;
  createdAt: string | number | Date | null | undefined;
  updatedAt: string | number | Date | null | undefined;
}

interface ClaimsTableProps {
  claims: Claim[];
  onDelete?: (id: string) => Promise<void>;
  isLoading?: boolean;
}

function formatClaimDate(dateValue: unknown): string {
  if (dateValue === null || dateValue === undefined) return "N/A";

  if (dateValue instanceof Date) {
    return isValid(dateValue) ? format(dateValue, "MMM d, yyyy") : "N/A";
  }

  if (typeof dateValue === "number") {
    const fromNumber = new Date(dateValue);
    return isValid(fromNumber) ? format(fromNumber, "MMM d, yyyy") : "N/A";
  }

  if (typeof dateValue === "string") {
    if (!dateValue.trim()) return "N/A";

    const parsed = parseISO(dateValue);
    if (isValid(parsed)) {
      return format(parsed, "MMM d, yyyy");
    }

    const fallback = new Date(dateValue);
    return isValid(fallback) ? format(fallback, "MMM d, yyyy") : "N/A";
  }

  return "N/A";
}

export default function ClaimsTable({
  claims,
  onDelete,
  isLoading = false,
}: ClaimsTableProps) {
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const handleDelete = async (id: string, claimNumber: string) => {
    if (!window.confirm(`Delete claim ${claimNumber}? This cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    try {
      if (onDelete) {
        await onDelete(id);
      }
    } finally {
      setDeletingId(null);
    }
  };

  if (claims.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">No claims found</p>
        <Link href="/dashboard/claims/create">
          <Button>Create Your First Claim</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Claim #
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Title
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Status
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Created
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {claims.map((claim) => (
            <tr
              key={claim.id}
              className="border-b border-gray-200 hover:bg-gray-50 transition"
            >
              <td className="px-6 py-4 text-sm font-medium text-gray-900">
                {claim.claimNumber}
              </td>
              <td className="px-6 py-4 text-sm text-gray-700">
                <Link
                  href={`/dashboard/claims/${claim.id}`}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  {claim.title}
                </Link>
              </td>
              <td className="px-6 py-4 text-sm">
                <StatusBadge status={claim.status} size="sm" />
              </td>
              <td className="px-6 py-4 text-sm text-gray-700">
                {formatClaimDate(claim.createdAt)}
              </td>
              <td className="px-6 py-4 text-sm space-x-2 flex">
                <Link href={`/dashboard/claims/${claim.id}`}>
                  <Button variant="secondary" size="sm">
                    View
                  </Button>
                </Link>
                <button
                  onClick={() => handleDelete(claim.id, claim.claimNumber)}
                  disabled={deletingId === claim.id || isLoading}
                  className="px-3 py-1.5 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded transition disabled:opacity-50"
                >
                  {deletingId === claim.id ? "Deleting..." : "Delete"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
