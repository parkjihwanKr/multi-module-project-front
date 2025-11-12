// src/features/product/components/products/components/LabeledRow.tsx
import React from "react";

export default function LabeledRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
      <div className="flex justify-between py-1 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium">{children}</span>
      </div>
  );
}
