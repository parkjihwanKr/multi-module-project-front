// src/App.tsx
import {BrowserRouter, Route, Routes} from "react-router-dom";
import AuthBootstrap from "./features/devPanel/components/common/AuthBootstrap.tsx";
import DevHome from "./features/devPanel/pages/DevHome";
import ProductsPage from "./features/devPanel/pages/ProductsPage.tsx";
import ProductDetailsPage from "./features/devPanel/pages/ProductDetailsPage";
import ProductEditPage from "./features/devPanel/pages/ProductEditPage.tsx";
import TossPaymentSuccessPage
  from "@/features/devPanel/components/payments/toss/TosspaymentSuccessPage.tsx";

type AppProps = { children?: React.ReactNode };

export default function App({ children }: AppProps) {
  return (
      <BrowserRouter>
        <AuthBootstrap>
          <Routes>
            <Route path="/" element={<DevHome />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/my-products" element={<ProductsPage mine />} />
            <Route path="/products/:id" element={<ProductDetailsPage />} />
            <Route path="/products/:id/edit" element={<ProductEditPage />} />
            <Route path="/payments/toss/success" element={<TossPaymentSuccessPage />} />
          </Routes>
        </AuthBootstrap>
        {children ?? null}
      </BrowserRouter>
  );
}
