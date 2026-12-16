import type { PromotionType, TimeSaleStockAllocation } from "./index";

export type PromotionCreateForm = {
  salesLimit: string;
  timeSaleUnitPrice: string;
  stockAllocations: TimeSaleStockAllocation[];
  productIds: string[];
  type: PromotionType;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
};
