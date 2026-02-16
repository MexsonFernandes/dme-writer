"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/Common/Button";
import ClaimsTable from "@/components/Claims/ClaimsTable";
import { useRouter } from "next/navigation";
import type { ClaimStatus } from "@prisma/client";

interface Claim {
  id: string;
  claimNumber: string;
  title: string;
  status: ClaimStatus;
  createdAt: string;
  updatedAt: string;
}

export default function ClaimsPage() {
  const router = useRouter();
  const { token, isLoading: authLoading } = useAuth();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<string>("ALL");

  useEffect(() => {
    if (!authLoading && token) {
      fetchClaims();
    } else if (authLoading === false && !token) {
      setIsLoading(false);
      setError("Not authenticated");
    }
  }, [token, authLoading]);

  useEffect(() => {
    if (filter !== "ALL") {
      fetchClaims();
    }
  }, [filter]);

  const fetchClaims = async () => {
    try {
      setIsLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: "1",
        limit: "50",
      });

      if (filter !== "ALL") {
        params.append("status", filter);
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(`/api/claims?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error("Failed to fetch claims");
      }

      const data = await response.json();
      setClaims(data.data.claims || []);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setError("Request timeout. Please try again.");
      } else {
        setError(err instanceof Error ? err.message : "Failed to fetch claims");
      }
      console.error("Fetch claims error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/claims/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete claim");
      }

      // Remove from UI
      setClaims((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete claim");
    }
  };

  if (authLoading || isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-r-transparent" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div>
            <Link href="/dashboard" className="text-blue-600 hover:text-blue-700 inline-block mb-2">
              ← Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">My Claims</h1>
            <p className="text-gray-600 mt-1">
              Manage your DME claims and view their status
            </p>
          </div>
          <Link href="/dashboard/claims/create">
            <Button>+ New Claim</Button>
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Filter */}
        <div className="mb-6 flex gap-2">
          {["ALL", "DRAFT", "IN_PROGRESS", "READY", "SUBMITTED"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded font-medium transition ${
                filter === status
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              }`}
            >
              {status === "IN_PROGRESS" ? "In Progress" : status}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow">
          <ClaimsTable claims={claims} onDelete={handleDelete} isLoading={isLoading} />
        </div>
      </div>
    </main>
  );
}
