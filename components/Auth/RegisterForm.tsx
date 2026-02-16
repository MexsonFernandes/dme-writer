"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/Common/Button";
import Input from "@/components/Common/Input";
import Link from "next/link";
import { isStrongPassword } from "@/lib/auth";

export default function RegisterForm() {
  const router = useRouter();
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    fullName: "",
    providerName: "",
    phone: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Email validation
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    // Provider name validation
    if (!formData.fullName) {
      newErrors.fullName = "Full name is required";
    }

    // Provider name validation
    if (!formData.providerName) {
      newErrors.providerName = "Provider name is required";
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else {
      const passwordCheck = isStrongPassword(formData.password);
      if (!passwordCheck.isValid) {
        newErrors.password = passwordCheck.errors.join(", ");
      }
    }

    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await register({
        email: formData.email,
        password: formData.password,
        fullName: formData.fullName,
        providerName: formData.providerName,
        phone: formData.phone || undefined,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      <Input
        label="Email"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        placeholder="you@example.com"
        error={errors.email}
        required
        disabled={loading}
      />

      <Input
        label="Full Name"
        name="fullName"
        value={formData.fullName}
        onChange={handleChange}
        placeholder="John Smith"
        error={errors.fullName}
        required
        disabled={loading}
      />

      <Input
        label="Provider Name"
        name="providerName"
        value={formData.providerName}
        onChange={handleChange}
        placeholder="Your clinic or practice name"
        error={errors.providerName}
        required
        disabled={loading}
      />

      <Input
        label="Phone (optional)"
        name="phone"
        type="tel"
        value={formData.phone}
        onChange={handleChange}
        placeholder="(555) 123-4567"
        disabled={loading}
      />

      <Input
        label="Password"
        name="password"
        type="password"
        value={formData.password}
        onChange={handleChange}
        placeholder="••••••••"
        helperText="Min 8 chars, 1 uppercase, 1 lowercase, 1 number"
        error={errors.password}
        required
        disabled={loading}
      />

      <Input
        label="Confirm Password"
        name="confirmPassword"
        type="password"
        value={formData.confirmPassword}
        onChange={handleChange}
        placeholder="••••••••"
        error={errors.confirmPassword}
        required
        disabled={loading}
      />

      <div className="flex justify-between items-center text-sm">
        <Link href="/login" className="text-blue-600 hover:text-blue-700">
          Already have an account? Sign in
        </Link>
      </div>

      <Button fullWidth loading={loading} type="submit">
        {loading ? "Creating account..." : "Create Account"}
      </Button>
    </form>
  );
}
