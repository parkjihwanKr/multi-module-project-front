import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";            // ← 반드시 존재해야 함
import DevHome from "./features/devPanel/pages/DevHome";

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <DevHome />
    </React.StrictMode>
);