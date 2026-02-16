"use client";

import React, { useState } from "react";
import Link from "next/link";
import Button from "@/components/Common/Button";
import Input from "@/components/Common/Input";

interface PatientOption {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
}

interface ClaimFormProps {
  initialData?: {
    id?: string;
    title: string;
    patientId?: string;
  };
  patients?: PatientOption[];
  onSubmit: (data: { title: string; patientId: string }) => Promise<void>;
  isLoading?: boolean;
  submitLabel?: string;
}

export default function ClaimForm({
  initialData,
  patients,
  onSubmit,
  isLoading = false,
  submitLabel = "Create Claim",
}: ClaimFormProps) {
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    patientId: initialData?.patientId || "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = "Claim title is required";
    } else if (formData.title.length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    } else if (formData.title.length > 200) {
      newErrors.title = "Title must be less than 200 characters";
    }
    if (!formData.patientId) {
      newErrors.patientId = "Please select a patient";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Input
        label="Claim Title"
        name="title"
        value={formData.title}
        onChange={handleChange}
        placeholder="e.g., John Smith - Wheelchair DME Claim"
        error={errors.title}
        helperText="Enter a descriptive title for this claim"
        required
        disabled={isLoading}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Patient <span className="text-red-600 ml-1">*</span>
        </label>
        <select
          name="patientId"
          value={formData.patientId}
          onChange={handleChange}
          disabled={isLoading}
          className={`w-full px-4 py-2 border rounded-md text-gray-900 focus:outline-none focus:ring-2 ${
            errors.patientId ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"
          }`}
        >
          <option value="">Select a patient</option>
          {(patients || []).map((patient) => (
            <option key={patient.id} value={patient.id}>
              {patient.firstName}  {patient.lastName} ({patient.userId})
            </option>
          ))}
        </select>
        {errors.patientId && <p className="mt-1 text-sm text-red-600">{errors.patientId}</p>}
        <p className="mt-2 text-sm text-gray-600">
          Need to add a patient?{" "}
          <Link href="/dashboard/patients/create" className="text-blue-600 hover:text-blue-700">
            Create patient record
          </Link>
        </p>
      </div>

      <div className="flex gap-3">
        <Button fullWidth loading={isLoading} type="submit">
          {submitLabel}
        </Button>
        <Button
          fullWidth
          variant="outline"
          disabled={isLoading}
          onClick={() => window.history.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
