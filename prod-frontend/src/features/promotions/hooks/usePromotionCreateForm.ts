import { type FormEvent, useMemo, useState } from "react";
import { validateDraftContent } from "../../../utils/contentTextPolicy";
import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import {
  checkPromotionPeriodAvailability,
  type PromotionPeriodAvailabilityResponse,
} from "../api/checkPromotionPeriodAvailability";
import { registerPromotion } from "../api/registerPromotion";
import { stockAllocationError } from "../utils/timeSaleStockAllocation";
import { DAY_MS, DEFAULT_PROMOTION_TYPE, getPromotionTypeOption } from "../constants/promotionCreate";
import type { PromotionType, RegisterPromotionRequest } from "../types";
import type { PromotionCreateForm } from "../types/promotionCreate";
import type { PromotionTargetCatalogType } from "../api/getPromotionTargetProducts";
import type { ProductSummary } from "../../products/types";
import { KOREA_TIME_ZONE, createKoreaCalendarDate, toKoreaDateInputValue, toKoreaIsoInstant, toKoreaUtcInstant } from "../utils/koreaTime";

const initialStartAt = nextPromotionStartAt(createKoreaCalendarDate(new Date()));

const initialForm: PromotionCreateForm = {
  salesLimit: "",
  timeSaleUnitPrice: "",
  stockAllocations: [],
  productIds: [],
  type: DEFAULT_PROMOTION_TYPE,
  title: "",
  description: "",
  startDate: toKoreaDateInputValue(initialStartAt),
  endDate: toKoreaDateInputValue(addDays(initialStartAt, 6)),
};

export function usePromotionCreateForm() {
  const [form, setForm] = useState<PromotionCreateForm>(initialForm);
  const [availability, setAvailability] = useState<PromotionPeriodAvailabilityResponse | null>(null);
  const [isTermsAgreementOpen, setIsTermsAgreementOpen] = useState(false);
  const [isPeriodConfirmed, setIsPeriodConfirmed] = useState(false);

  const selectedPromotionType = getPromotionTypeOption(form.type);
  const earliestStartDate = toKoreaDateInputValue(new Date());
  const periodValidation = useMemo(
    () => getPeriodValidation(form.startDate, form.endDate, earliestStartDate, form.type),
    [earliestStartDate, form.endDate, form.startDate, form.type],
  );
  const promotionDays = periodValidation.days;
  const promotionFee = form.type === "TIME_SALE" ? 1000 : selectedPromotionType.dailyFee * promotionDays;
  const isValidPeriod = periodValidation.isValid;

  const resetAsyncState = () => {
    setAvailability(null);
  };

  const updateForm = <K extends keyof PromotionCreateForm>(key: K, value: PromotionCreateForm[K]) => {
    setForm((current) => ({ ...current, [key]: value,
      ...(key === "productIds" || key === "type" ? { stockAllocations: [], timeSaleUnitPrice: "" } : {}),
      ...(key === "type" && value === "TIME_SALE" ? { endDate: current.startDate } : {}) }));
    resetAsyncState();
    if (key === "type") setIsPeriodConfirmed(false);
  };

  const confirmPeriod = (startDate: string, endDate: string) => {
    setForm((current) => ({ ...current, startDate, endDate }));
    resetAsyncState();
    setIsPeriodConfirmed(true);
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
    selectedTarget: ProductSummary | undefined,
  ) => {
    event.preventDefault();
    const contentError = validateDraftContent(form.title, form.description, "프로모션명");
    if (contentError) { showInputError(contentError); return; }

    if (form.type === "TIME_SALE" && selectedTarget?.kind === "product" && stockAllocationError(form.stockAllocations)) {
      showInputError(stockAllocationError(form.stockAllocations));
      return;
    }

    if (!form.productIds.length) {
      showInputError("프로모션을 적용할 상품을 선택해 주세요.");
      return;
    }

    const targetSalePeriodError = getTargetSalePeriodError(form, selectedTarget);
    if (targetSalePeriodError) {
      showInputError(targetSalePeriodError);
      return;
    }

    if (!form.title.trim()) {
      showInputError("프로모션명을 입력해 주세요.");
      return;
    }

    if (!form.description.trim()) {
      showInputError("프로모션 설명을 입력해 주세요.");
      return;
    }

    if (!isValidPeriod) {
      showInputError(periodValidation.message);
      return;
    }

    if (!isPeriodConfirmed) {
      showInputError("스케줄 확인에서 프로모션 기간을 선택해 주세요.");
      return;
    }

    const nextAvailability = availability ?? (await requestPeriodAvailability(form));
    const isAvailable = nextAvailability.available ?? nextAvailability.isAvailable ?? false;

    setAvailability(nextAvailability);

    if (!isAvailable) {
      showInputError(`${formatDateRange(form.startDate, form.endDate)} 기간은 프로모션 불가능한 날짜입니다.`);
      return;
    }

    setIsTermsAgreementOpen(true);
  };

  const handleAgreeTermsSubmit = async (
    termsAgreed: boolean,
    targetCatalogType: PromotionTargetCatalogType,
    selectedTarget: ProductSummary | undefined,
  ): Promise<boolean> => {
    try {
      const contentError = validateDraftContent(form.title, form.description, "프로모션명");
      if (contentError) { showInputError(contentError); return false; }
      if (!termsAgreed) {
        showInputError("프로모션 이용약관에 동의해 주세요.");
        return false;
      }
      if (form.type === "TIME_SALE" && targetCatalogType !== "PRODUCT" && form.salesLimit && !/^[1-9][0-9]{0,8}$/.test(form.salesLimit)) {
        showInputError("판매 한도는 1~999999999 정수로 입력하거나 비워 주세요.");
        return false;
      }
      if (form.type === "TIME_SALE" && targetCatalogType === "PRODUCT" && form.timeSaleUnitPrice
          && !/^[1-9][0-9]{0,11}$/.test(form.timeSaleUnitPrice)) {
        showInputError("타임세일 판매가는 양의 원 단위 정수로 입력해 주세요.");
        return false;
      }
      if (form.type === "TIME_SALE" && targetCatalogType === "PRODUCT" && stockAllocationError(form.stockAllocations)) {
        showInputError(stockAllocationError(form.stockAllocations));
        return false;
      }

      const targetSalePeriodError = getTargetSalePeriodError(form, selectedTarget);
      if (targetSalePeriodError) {
        showInputError(targetSalePeriodError);
        return false;
      }
      if (!selectedTarget) {
        showInputError("프로모션을 적용할 상품을 선택해 주세요.");
        return false;
      }

      await registerPromotion(toRegisterPromotionRequest(
        form, targetCatalogType, selectedTarget, promotionFee,
      ), {
        showSuccess: false,
        suppressErrorModal: true,
      });
      setIsTermsAgreementOpen(false);
      return true;
    } catch (error) {
      setIsTermsAgreementOpen(false);
      showStandardResponseError({
        code: null,
        message: getErrorMessage(error),
        status: getErrorStatus(error),
      });
      return false;
    }
  };

  return {
    availability,
    confirmPeriod,
    earliestStartDate,
    form,
    handleAgreeTermsSubmit,
    handleSubmit,
    isPeriodConfirmed,
    isTermsAgreementOpen,
    isValidPeriod,
    promotionDays,
    promotionFee,
    selectedPromotionType,
    setIsTermsAgreementOpen,
    updateForm,
  };
}

function showInputError(message: string) {
  showStandardResponseError({ code: "VALID-ERROR", message, status: 400 });
}

function getTargetSalePeriodError(
  form: PromotionCreateForm,
  target: Pick<ProductSummary, "targetSaleStartAt" | "targetSaleEndAt"> | undefined,
): string | null {
  if (!target?.targetSaleStartAt || !target.targetSaleEndAt) {
    return "선택한 대상의 판매 기간 정보를 찾을 수 없습니다.";
  }

  const promotionStartAt = new Date(toStartAtIsoInstant(form.startDate, form.type));
  const promotionEndAt = new Date(toEndAtIsoInstant(form.endDate, form.type));
  const targetSaleStartAt = new Date(target.targetSaleStartAt);
  const targetSaleEndAt = new Date(target.targetSaleEndAt);

  if ([promotionStartAt, promotionEndAt, targetSaleStartAt, targetSaleEndAt]
    .some((value) => Number.isNaN(value.getTime()))) {
    return "선택한 대상의 판매 기간 정보를 확인할 수 없습니다.";
  }
  if (promotionStartAt < targetSaleStartAt) {
    return "프로모션 시작 시간은 선택한 대상의 판매 시작 시간 이후여야 합니다.";
  }
  if (promotionEndAt > targetSaleEndAt) {
    return "프로모션 종료 시간은 선택한 대상의 판매 종료 시간 이전이어야 합니다.";
  }
  return null;
}

export function getRegisterNotice(type: PromotionType, promotionDays: number): string {
  const option = getPromotionTypeOption(type);
  return `선택한 기간은 ${promotionDays}일 기준입니다. ${option.label}은 같은 기간 최대 ${option.registrationLimit}개까지 등록 가능하므로 최종 등록 전에 중복 수량을 확인합니다.`;
}

function requestPeriodAvailability(form: PromotionCreateForm): Promise<PromotionPeriodAvailabilityResponse> {
  return checkPromotionPeriodAvailability({
    type: form.type,
    startAt: toStartAtIsoInstant(form.startDate, form.type),
    endAt: toEndAtIsoInstant(form.endDate, form.type),
    timeZone: KOREA_TIME_ZONE,
  });
}

function toRegisterPromotionRequest(
  form: PromotionCreateForm,
  targetCatalogType: PromotionTargetCatalogType,
  target: ProductSummary,
  promotionFee: number,
): RegisterPromotionRequest {
  const targetStatus = target.status.trim().toUpperCase();
  if (targetStatus !== "ON_SALE" && targetStatus !== "COMING_SOON") {
    throw new Error("판매 중이거나 판매 예정인 대상만 프로모션으로 등록할 수 있습니다.");
  }
  if (!target.targetSaleStartAt || !target.targetSaleEndAt) {
    throw new Error("선택한 대상의 판매 기간 정보를 찾을 수 없습니다.");
  }

  return {
    targetType: toPromotionTargetType(targetCatalogType),
    targetId: target.id,
    targetName: target.title,
    targetStatus,
    targetSaleStartAt: target.targetSaleStartAt,
    targetSaleEndAt: target.targetSaleEndAt,
    type: form.type,
    ...(form.type === "TIME_SALE" ? { stockAllocations: targetCatalogType === "PRODUCT" ? form.stockAllocations : [],
      ...(targetCatalogType !== "PRODUCT" && form.salesLimit ? { salesLimit: form.salesLimit } : {}),
      ...(targetCatalogType === "PRODUCT" && form.timeSaleUnitPrice ? { timeSaleUnitPrice: form.timeSaleUnitPrice } : {}) } : {}),
    ...(form.title.trim() ? { title: form.title.trim() } : {}),
    ...(form.description.trim() ? { description: form.description.trim() } : {}),
    promotionFee: String(promotionFee),
    startAt: toStartAtIsoInstant(form.startDate, form.type),
    endAt: toEndAtIsoInstant(form.endDate, form.type),
    timeZone: KOREA_TIME_ZONE,
  };
}

function toPromotionTargetType(type: PromotionTargetCatalogType): RegisterPromotionRequest["targetType"] {
  return type === "MEME_EMOJI" ? "MEME_EMOJI" : type;
}

function getPeriodValidation(
  startDate: string,
  endDate: string,
  earliestStartDate: string,
  type: PromotionType,
): { days: number; isValid: boolean; message: string } {
  const start = parseDateInputValue(startDate);
  const end = parseDateInputValue(endDate);
  const earliestStart = parseDateInputValue(earliestStartDate);

  if (!start || !end || !earliestStart) {
    return { days: 0, isValid: false, message: "시작일과 종료일을 선택해주세요." };
  }

  if (start.getTime() < earliestStart.getTime()) {
    return { days: 0, isValid: false, message: "프로모션 시작일은 오늘 이후 날짜만 선택할 수 있습니다." };
  }

  if (type === "TIME_SALE") {
    return { days: 1, isValid: startDate === endDate, message: startDate === endDate ? "" : "타임세일은 같은 날짜만 지정할 수 있습니다." };
  }
  if (start.getDay() !== 1) {
    return { days: 0, isValid: false, message: "시작일은 월요일로만 지정할 수 있습니다." };
  }

  if (end.getDay() !== 0) {
    return { days: 0, isValid: false, message: "종료일은 일요일로만 지정할 수 있습니다." };
  }

  if (end.getTime() < start.getTime()) {
    return { days: 0, isValid: false, message: "종료일은 시작일 이후여야 합니다." };
  }

  const days = Math.floor((end.getTime() - start.getTime()) / DAY_MS) + 1;
  if (days % 7 !== 0) {
    return { days: 0, isValid: false, message: "프로모션 기간은 월요일부터 일요일까지 1주 단위로만 선택할 수 있습니다." };
  }

  return { days, isValid: true, message: "" };
}

function nextPromotionStartAt(date: Date): Date {
  const startAt = new Date(date);
  const daysUntilNextMonday = (8 - startAt.getDay()) % 7 || 7;
  startAt.setDate(startAt.getDate() + daysUntilNextMonday);
  startAt.setHours(0, 0, 0, 0);
  return startAt;
}

function addDays(date: Date, days: number): Date {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function parseDateInputValue(value: string): Date | null {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function toStartAtIsoInstant(value: string, type: PromotionType): string {
  return type === "TIME_SALE" ? toKoreaUtcInstant(value, "16:30:00") : toKoreaIsoInstant(value, "00:00:00");
}

function toEndAtIsoInstant(value: string, type: PromotionType): string {
  return type === "TIME_SALE" ? toKoreaUtcInstant(value, "17:15:00") : toKoreaIsoInstant(value, "23:59:00");
}

function formatDateRange(startDate: string, endDate: string): string {
  return `${startDate}~${endDate}`;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "프로모션 등록에 실패했습니다.";
}

function getErrorStatus(error: unknown): 400 | 403 | 404 | 429 | 500 {
  if (error && typeof error === "object" && "status" in error) {
    const status = (error as { status?: unknown }).status;
    if (status === 400 || status === 403 || status === 404 || status === 429 || status === 500) {
      return status;
    }
  }
  return 500;
}
