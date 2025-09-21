import React from "react";
import "./index.css"
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// 아래 두 컴포넌트가 "default export"인지 확인하세요.
// (아래 2번 항목 참고)
import DevHome from "./features/devPanel/pages/DevHome";
import LoginCallback from "./features/devPanel/components/LoginCallback";
import {setAccessToken} from "@/features/devPanel/api/client.ts";

createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DevHome />} />
          <Route path="/login/callback" element={<LoginCallback />} />
        </Routes>
      </BrowserRouter>
    </React.StrictMode>
);

const boot = sessionStorage.getItem("boot_access_token");
if (boot) {
  setAccessToken(boot);
  sessionStorage.removeItem("boot_access_token");
}