import SiteLayout from "../../../components/SiteLayout";
import CategoriesSection from "../../categories/components/CategoriesSection";
import OrderRankingSection from "../../orders/components/OrderRankingSection";
import BestProductsSection from "../../products/components/BestProductsSection";
import PromotionSection from "../../promotions/components/PromotionSection";

export default function MainPage() {
  return (
    <SiteLayout topContent={<PromotionSection />}>
      <CategoriesSection />
      <BestProductsSection />
      <OrderRankingSection />
    </SiteLayout>
  );
}
