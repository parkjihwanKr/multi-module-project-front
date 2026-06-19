import { type FormEvent, useMemo, useState } from "react";
import {
  checkPromotionPeriodAvailability,
  type PromotionPeriodAvailabilityResponse,
} from "../api/checkPromotionPeriodAvailability";
import { registerPromotion } from "../api/registerPromotion";
import { DAY_MS, DEFAULT_PROMOTION_TYPE, getPromotionTypeOption } from "../constants/promotionCreate";
import type { PromotionType, RegisterPromotionRequest } from "../types";

export type PromotionCreateForm = {
  productIds: string[];
  type: PromotionType;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
};

const initialStartAt = nextPromotionStartAt(new Date());

const initialForm: PromotionCreateForm = {
  productIds: [],
  type: DEFAULT_PROMOTION_TYPE,
  title: "",
  description: "",
  startDate: toDateInputValue(initialStartAt),
  endDate: toDateInputValue(addDays(initialStartAt, 6)),
};

export function usePromotionCreateForm() {
  const [form, setForm] = useState<PromotionCreateForm>(initialForm);
  const [submitMessage, setSubmitMessage] = useState("");
  const [periodMessage, setPeriodMessage] = useState("");
  const [periodAvailabilityModalMessage, setPeriodAvailabilityModalMessage] = useState("");
  const [periodValidationModalMessage, setPeriodValidationModalMessage] = useState("");
  const [registrationErrorModalMessage, setRegistrationErrorModalMessage] = useState("");
  const [availability, setAvailability] = useState<PromotionPeriodAvailabilityResponse | null>(null);
  const [isTermsAgreementOpen, setIsTermsAgreementOpen] = useState(false);
  const [isRegistrationBlockedOpen, setIsRegistrationBlockedOpen] = useState(false);

  const selectedPromotionType = getPromotionTypeOption(form.type);
  const earliestStartDate = toDateInputValue(new Date());
  const periodValidation = useMemo(
    () => getPeriodValidation(form.startDate, form.endDate, earliestStartDate),
    [earliestStartDate, form.endDate, form.startDate],
  );
  const promotionDays = periodValidation.days;
  const promotionFee = selectedPromotionType.dailyFee * promotionDays;
  const isValidPeriod = periodValidation.isValid;

  const resetAsyncState = () => {
    setSubmitMessage("");
    setPeriodMessage("");
    setPeriodAvailabilityModalMessage("");
    setPeriodValidationModalMessage("");
    setRegistrationErrorModalMessage("");
    setAvailability(null);
  };

  const updateForm = <K extends keyof PromotionCreateForm>(key: K, value: PromotionCreateForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    resetAsyncState();
  };

  const updateStartDate = (value: string) => {
    resetAsyncState();

    if (!isMonday(value)) {
      setPeriodValidationModalMessage("시작일은 월요일로만 지정할 수 있습니다.");
      return;
    }

    setForm((current) => ({ ...current, startDate: value }));
  };

  const updateEndDate = (value: string) => {
    resetAsyncState();

    if (!isSunday(value)) {
      setPeriodValidationModalMessage("종료일은 일요일로만 지정할 수 있습니다.");
      return;
    }

    setForm((current) => ({ ...current, endDate: value }));
  };

  const handleCheckPeriod = async () => {
    if (isRegistrationBlockedNow(new Date())) {
      setIsRegistrationBlockedOpen(true);
      return;
    }

    if (!isValidPeriod) {
      setPeriodValidationModalMessage(periodValidation.message);
      return;
    }

    const nextAvailability = await requestPeriodAvailability(form);
    const isAvailable = nextAvailability.available ?? nextAvailability.isAvailable ?? false;

    setAvailability(nextAvailability);
    setPeriodAvailabilityModalMessage(
      `${formatDateRange(form.startDate, form.endDate)} 기간은 프로모션 ${
        isAvailable ? "가능 날짜입니다." : "불가능한 날짜입니다."
      }`,
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.productIds.length) {
      setSubmitMessage("프로모션을 적용할 상품을 한 개 이상 선택해 주세요.");
      return;
    }

    if (isRegistrationBlockedNow(new Date())) {
      setIsRegistrationBlockedOpen(true);
      return;
    }

    if (!isValidPeriod) {
      setSubmitMessage(periodValidation.message);
      return;
    }

    const nextAvailability = availability ?? (await requestPeriodAvailability(form));
    const isAvailable = nextAvailability.available ?? nextAvailability.isAvailable ?? false;

    setAvailability(nextAvailability);

    if (!isAvailable) {
      setPeriodAvailabilityModalMessage(`${formatDateRange(form.startDate, form.endDate)} 기간은 프로모션 불가능한 날짜입니다.`);
      return;
    }

    setIsTermsAgreementOpen(true);
  };

  const handleAgreeTermsSubmit = async (termsAgreed: boolean): Promise<boolean> => {
    try {
      const requests = form.productIds.map((productId) => toRegisterPromotionRequest(form, productId, promotionFee, termsAgreed));
      await Promise.all(requests.map(registerPromotion));
      setIsTermsAgreementOpen(false);
      setSubmitMessage("프로모션 등록 요청이 완료되었습니다.");
      return true;
    } catch (error) {
      setIsTermsAgreementOpen(false);
      setRegistrationErrorModalMessage(getErrorMessage(error));
      return false;
    }
  };

  return {
    availability,
    earliestStartDate,
    form,
    handleAgreeTermsSubmit,
    handleCheckPeriod,
    handleSubmit,
    isRegistrationBlockedOpen,
    isTermsAgreementOpen,
    isValidPeriod,
    periodAvailabilityModalMessage,
    periodMessage,
    periodValidationModalMessage,
    promotionDays,
    promotionFee,
    registrationErrorModalMessage,
    selectedPromotionType,
    setIsRegistrationBlockedOpen,
    setIsTermsAgreementOpen,
    setPeriodAvailabilityModalMessage,
    setPeriodValidationModalMessage,
    setRegistrationErrorModalMessage,
    submitMessage,
    updateEndDate,
    updateForm,
    updateStartDate,
  };
}

export function getRegisterNotice(type: PromotionType, promotionDays: number): string {
  const option = getPromotionTypeOption(type);
  return `선택한 기간은 ${promotionDays}일 기준입니다. ${option.label}은 같은 기간 최대 ${option.registrationLimit}개까지 등록 가능하므로 최종 등록 전에 중복 수량을 확인합니다.`;
}

function requestPeriodAvailability(form: PromotionCreateForm): Promise<PromotionPeriodAvailabilityResponse> {
  return checkPromotionPeriodAvailability({
    type: form.type,
    startAt: toStartAtIsoInstant(form.startDate),
    endAt: toEndAtIsoInstant(form.endDate),
  });
}

function toRegisterPromotionRequest(
  form: PromotionCreateForm,
  productId: string,
  promotionFee: number,
  termsAgreed: boolean,
): RegisterPromotionRequest {
  return {
    productId,
    type: form.type,
    ...(form.title.trim() ? { title: form.title.trim() } : {}),
    ...(form.description.trim() ? { description: form.description.trim() } : {}),
    promotionFee: String(promotionFee),
    startAt: toStartAtIsoInstant(form.startDate),
    endAt: toEndAtIsoInstant(form.endDate),
    termsAgreed,
  };
}

function getPeriodValidation(
  startDate: string,
  endDate: string,
  earliestStartDate: string,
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

function isRegistrationBlockedNow(now: Date): boolean {
  const day = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const fridayBlockStart = 18 * 60 + 1;
  const mondayBlockEnd = 8 * 60 + 59;

  return (day === 5 && minutes >= fridayBlockStart) || day === 6 || day === 0 || (day === 1 && minutes <= mondayBlockEnd);
}

function nextPromotionStartAt(date: Date): Date {
  const startAt = new Date(date);
  const daysUntilNextMonday = (8 - startAt.getDay()) % 7 || 7;
  startAt.setDate(startAt.getDate() + daysUntilNextMonday);
  startAt.setHours(9, 0, 0, 0);
  return startAt;
}

function addDays(date: Date, days: number): Date {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateInputValue(value: string): Date | null {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function isMonday(value: string): boolean {
  return parseDateInputValue(value)?.getDay() === 1;
}

function isSunday(value: string): boolean {
  return parseDateInputValue(value)?.getDay() === 0;
}

function toStartAtIsoInstant(value: string): string {
  const date = parseDateInputValue(value);
  if (!date) return "";
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 9, 0, 0, 0).toISOString();
}

function toEndAtIsoInstant(value: string): string {
  const date = parseDateInputValue(value);
  if (!date) return "";
  const nextMonday = addDays(date, 1);
  return new Date(nextMonday.getFullYear(), nextMonday.getMonth(), nextMonday.getDate(), 8, 59, 0, 0).toISOString();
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
