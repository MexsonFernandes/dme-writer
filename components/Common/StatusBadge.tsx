"use client";

import React from "react";
import { format } from "date-fns";
import clsx from "clsx";
import { ClaimStatus } from "@prisma/client";

interface StatusBadgeProps {
  status: ClaimStatus;
  size?: "sm" | "md" | "lg";
}

const getStatusColor = (status: ClaimStatus) => {
  switch (status) {
    case "DRAFT":
      return { bg: "bg-gray-100", text: "text-gray-800" };
    case "IN_PROGRESS":
      return { bg: "bg-blue-100", text: "text-blue-800" };
    case "READY":
      return { bg: "bg-green-100", text: "text-green-800" };
    case "SUBMITTED":
      return { bg: "bg-purple-100", text: "text-purple-800" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-800" };
  }
};

const getStatusLabel = (status: ClaimStatus): string => {
  return status.replace(/_/g, " ");
};

export default function StatusBadge({
  status,
  size = "md",
}: StatusBadgeProps) {
  const colors = getStatusColor(status);
  const padding =
    size === "sm" ? "px-2 py-1 text-xs" : size === "lg" ? "px-4 py-2 text-base" : "px-3 py-1.5 text-sm";

  return (
    <span
      className={clsx(
        "inline-block rounded-full font-semibold",
        colors.bg,
        colors.text,
        padding
      )}
    >
      {getStatusLabel(status)}
    </span>
  );
}
