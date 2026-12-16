export type RefundPageProps = {
  amount: number | string;
  backPath: string;
  breadcrumb: string;
  paymentKey: string;
  status: string;
  submitErrorMessage: string;
  targetId: string;
  targetLabel: string;
  targetName: string;
  targetTypeLabel: string;
  title: string;
  requiresReturnReview?: boolean;
  existingReview?: boolean;
  returnShippingCost?: number;
  approvedRefundAmount?: number;
  canRequestRefund?: boolean;
  onRefund: (reasonCode: string, reason: string) => Promise<void | { reviewPending?: boolean }>;
};
