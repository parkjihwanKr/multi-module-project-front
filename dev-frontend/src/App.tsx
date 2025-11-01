// src/App.tsx
import {BrowserRouter, Route, Routes} from "react-router-dom";
import AuthBootstrap from "./features/devPanel/components/AuthBootstrap.tsx";
import DevHome from "./features/devPanel/pages/DevHome";
import ProductsPage from "./features/devPanel/pages/ProductsPage.tsx";

type AppProps = { children?: React.ReactNode }; // ← 선택으로 변경

export default function App({ children }: AppProps) {
  return (
      <BrowserRouter>
        <AuthBootstrap>
          <Routes>
            <Route path="/" element={<DevHome />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/my-products" element={<ProductsPage mine />} />
          </Routes>
        </AuthBootstrap>
        {children ?? null}
      </BrowserRouter>
  );
}
