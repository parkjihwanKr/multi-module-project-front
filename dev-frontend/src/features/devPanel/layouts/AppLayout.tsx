// src/layouts/AppLayout.tsx
import type {ReactNode} from "react";
import {useDevPanel} from "../hooks/useDevPanel";
import LoginModal from "../../devPanel/components/auth/LoginModal.tsx";

type Props = { header?: ReactNode; footer?: ReactNode; children: ReactNode };

export default function AppLayout({ header, footer, children }: Props) {

  const { loginOpen, closeLoginModal, onProviderLogin } = useDevPanel();

  return (
      <div className="min-h-screen grid grid-rows-[auto_1fr_auto] bg-[#222222] text-white">
        <header className="relative min-h-0">{header}</header>
        <main className="flex flex-col overflow-y-auto">
          {children}
        </main>
        <footer className="min-h-0">{footer}</footer>
        <LoginModal
            open={loginOpen}
            onClose={closeLoginModal}
            onProviderLogin={onProviderLogin}
        />
      </div>
  );
}
