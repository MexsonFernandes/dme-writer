"use client";

import React from "react";
import clsx from "clsx";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  variant?: "primary" | "secondary" | "danger" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

function getVariantStyles(variant?: string): string {
  switch (variant) {
    case "secondary":
      return "bg-gray-200 text-gray-900 hover:bg-gray-300 focus-visible:ring-gray-400";
    case "danger":
      return "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500";
    case "outline":
      return "border border-gray-300 bg-white text-gray-900 hover:bg-gray-50 focus-visible:ring-gray-400";
    case "ghost":
      return "bg-transparent text-gray-900 hover:bg-gray-100 focus-visible:ring-gray-400";
    default:
      return "bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-500";
  }
}

function getSizeStyles(size?: string): string {
  switch (size) {
    case "sm":
      return "h-8 px-3 text-sm";
    case "lg":
      return "h-12 px-6 text-lg";
    default:
      return "h-10 px-4 text-base";
  }
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      fullWidth,
      loading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        className={clsx(
          "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
          getVariantStyles(variant),
          getSizeStyles(size),
          fullWidth && "w-full",
          className
        )}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <span className="mr-2 h-4 w-4 animate-spin border-2 border-current border-r-transparent rounded-full" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
