import ProductsPage from "./ProductsPage";
import { useSearchParams } from "react-router-dom";
import { productPageTabs } from "../constants/productPage";

export default function ProductPolicyViolationPage() {
  const [params] = useSearchParams();
  const mode = productPageTabs.find((tab) => tab.mode === params.get("type"))?.mode ?? "all";
  return <ProductsPage mode={mode} isPolicyViolationPage />;
}
