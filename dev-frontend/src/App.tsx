// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthBootstrap from "./features/devPanel/components/AuthBootstrap.tsx";
import DevHome from "./features/devPanel/pages/DevHome";
import LoginCallback from "./features/devPanel/components/LoginCallback";

type AppProps = { children?: React.ReactNode }; // ← 선택으로 변경

export default function App({ children }: AppProps) {
  return (
      <BrowserRouter>
        <AuthBootstrap>
          <Routes>
            <Route path="/" element={<DevHome />} />
            <Route path="/login/callback" element={<LoginCallback />} />
          </Routes>
        </AuthBootstrap>
        {children ?? null}
      </BrowserRouter>
  );
}
