"use client";

import React from "react";
import { ValidationError } from "@/lib/validation";

interface ValidationErrorsProps {
  completionPercentage: number;
  errors: ValidationError[];
  warnings: ValidationError[];
  onJumpToField?: (field: string) => void;
}

export default function ValidationErrors({
  completionPercentage,
  errors,
  warnings,
  onJumpToField,
}: ValidationErrorsProps) {
  const hasIssues = errors.length > 0 || warnings.length > 0;

  return (
    <div className="space-y-4">
      {/* Completion Progress */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-700">
              Data Completion
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Required fields filled
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-blue-600">
              {completionPercentage}%
            </p>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className="bg-blue-600 h-full transition-all duration-300"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Errors Section */}
      {errors.length > 0 && (
        <div className="bg-white rounded-lg border border-red-200 bg-red-50 p-6">
          <div className="flex items-center gap-2 mb-4">
            <svg
              className="w-5 h-5 text-red-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <h3 className="font-semibold text-red-900">
              {errors.length} Error{errors.length !== 1 ? "s" : ""}
            </h3>
          </div>
          <div className="space-y-2">
            {errors.map((error, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between p-3 bg-white rounded border border-red-200"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-900">
                    {error.field}
                  </p>
                  <p className="text-sm text-red-700">{error.message}</p>
                </div>
                {onJumpToField && (
                  <button
                    onClick={() => onJumpToField(error.field)}
                    className="ml-4 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100 rounded"
                  >
                    Fix
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warnings Section */}
      {warnings.length > 0 && (
        <div className="bg-white rounded-lg border border-yellow-200 bg-yellow-50 p-6">
          <div className="flex items-center gap-2 mb-4">
            <svg
              className="w-5 h-5 text-yellow-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <h3 className="font-semibold text-yellow-900">
              {warnings.length} Warning{warnings.length !== 1 ? "s" : ""}
            </h3>
          </div>
          <div className="space-y-2">
            {warnings.map((warning, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between p-3 bg-white rounded border border-yellow-200"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-yellow-900">
                    {warning.field}
                  </p>
                  <p className="text-sm text-yellow-700">{warning.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!hasIssues && completionPercentage === 100 && (
        <div className="bg-white rounded-lg border border-green-200 bg-green-50 p-6">
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-green-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <p className="text-green-900 font-medium">All data is valid ✓</p>
          </div>
        </div>
      )}
    </div>
  );
}
