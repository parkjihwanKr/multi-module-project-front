// src/layouts/AppLayout.tsx
import React, { ReactNode } from "react";

type Props = { header?: ReactNode; footer?: ReactNode; children: ReactNode };

export default function AppLayout({ header, footer, children }: Props) {
  return (
      <div className="grid h-dvh grid-rows-[10dvh_1fr_10dvh] bg-[#222222] text-white">
        <header className="relative min-h-0">{header}</header>
        <main className="min-h-0 overflow-hidden">{children}</main>
        <footer className="min-h-0">{footer}</footer>
      </div>
  );
}
