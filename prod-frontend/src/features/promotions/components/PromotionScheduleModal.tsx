import { useEffect, useMemo, useState } from "react";
import closeIcon from "../../../asset/icon/common/close.svg";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import CautionModal from "../../../common/CautionModal";
import HeaderModal from "../../../components/header/HeaderModal";
import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import { getPromotionMonthlySchedule, type PromotionMonthlySchedule } from "../api/getPromotionMonthlySchedule";
import type { PromotionType } from "../types";
import { createKoreaCalendarDate, toKoreaDateInputValue } from "../utils/koreaTime";

type PromotionScheduleModalProps = {
  startDate: string;
  endDate: string;
  type: PromotionType;
  earliestStartDate: string;
  onClose: () => void;
  onSelectPeriod: (startDate: string, endDate: string) => void;
};

export default function PromotionScheduleModal({ startDate, endDate, type, earliestStartDate, onClose, onSelectPeriod }: PromotionScheduleModalProps) {
  const [selectedStartDate, setSelectedStartDate] = useState(startDate);
  const [selectedEndDate, setSelectedEndDate] = useState(endDate);
  const [schedule, setSchedule] = useState<PromotionMonthlySchedule | null>(null);
  const [isScheduleLoading, setIsScheduleLoading] = useState(true);
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const today = createKoreaCalendarDate(new Date());
  const firstSelectableDate = localDate(addDays(today, 1));
  const validationMessage = useMemo(
    () => getPeriodValidationMessage(selectedStartDate, selectedEndDate, earliestStartDate),
    [earliestStartDate, selectedEndDate, selectedStartDate],
  );
  const start = parseDate(selectedStartDate);
  const end = parseDate(selectedEndDate);
  const calendarDays = createCalendarDays(start);
  const month = selectedStartDate.slice(0, 7);
  const scheduleValidationMessage = getScheduleValidationMessage(start, end, schedule, today, isScheduleLoading);
  const selectionMessage = validationMessage || scheduleValidationMessage;

  const handleStartDateChange = (value: string) => {
    const date = parseDate(value);
    if (date && date.getDay() !== 1) {
      showDateValidationError("시작일은 월요일만 선택 가능합니다.");
      return;
    }
    setSelectedStartDate(value);
  };

  const handleEndDateChange = (value: string) => {
    const date = parseDate(value);
    if (date && date.getDay() !== 0) {
      showDateValidationError("종료일은 일요일만 선택 가능합니다.");
      return;
    }
    setSelectedEndDate(value);
  };

  useEffect(() => {
    let active = true;
    setIsScheduleLoading(true);
    setSchedule(null);
    void getPromotionMonthlySchedule(type, month)
      .then((response) => {
        if (!active) return;
        setSchedule(response);
        setIsScheduleLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setSchedule(null);
        setIsScheduleLoading(false);
      });
    return () => { active = false; };
  }, [month, type]);

  return (
    <>
    <HeaderModal labelledBy="promotion-schedule-title" onClose={onClose}>
      <header className="header-modal-header promotion-schedule-modal-header">
        <button
          type="button"
          className="promotion-schedule-guide"
          aria-label="프로모션 기간 선택 안내 보기"
          onClick={() => setIsGuidelineOpen(true)}
        >
          <img src={guidelineIcon} alt="" aria-hidden="true" />
        </button>
        <h2 id="promotion-schedule-title">프로모션 스케줄 확인</h2>
        <button type="button" aria-label="프로모션 스케줄 확인 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="promotion-register-confirm-modal">
        <div className="promotion-schedule-period-fields">
          <label>
            <span>시작일</span>
            <input min={firstSelectableDate} type="date" value={selectedStartDate} onChange={(event) => handleStartDateChange(event.target.value)} />
          </label>
          <label>
            <span>종료일</span>
            <input min={selectedStartDate || firstSelectableDate} type="date" value={selectedEndDate} onChange={(event) => handleEndDateChange(event.target.value)} />
          </label>
        </div>
        {selectionMessage ? <p role="alert">{selectionMessage}</p> : null}
        <div className="promotion-schedule-calendar" role="grid" aria-label="선택한 월의 프로모션 가능 일정">
          <strong className="promotion-schedule-calendar-month">{formatMonth(month)}</strong>
          <div className="promotion-schedule-calendar-weekdays" aria-hidden="true">
            {['일', '월', '화', '수', '목', '금', '토'].map((weekday) => <span key={weekday}>{weekday}</span>)}
          </div>
          {calendarDays.map((day) => (
            <button
              key={day.key}
              type="button"
              role="gridcell"
              className={dayClassName(day.date, month, start, end, schedule, today)}
              disabled={!isWeekStartSelectable(day.date, schedule, today)}
              onClick={() => selectWeek(day.date, schedule, today, setSelectedStartDate, setSelectedEndDate)}
            >
              {isSameMonth(day.date, month) ? day.label : ""}
            </button>
          ))}
        </div>
        <div className="promotion-register-confirm-actions">
          <button className="promotion-schedule-select" type="button" disabled={Boolean(selectionMessage)} onClick={() => onSelectPeriod(selectedStartDate, selectedEndDate)}>
            선택
          </button>
          <button className="promotion-schedule-cancel" type="button" onClick={onClose}>취소</button>
        </div>
      </div>
    </HeaderModal>
    {isGuidelineOpen && (
      <CautionModal
        title="프로모션 기간 선택 안내"
        items={[
          "시작일과 종료일을 선택한 뒤 프로모션 기간을 확정해 주세요.",
          "시작일/종료일은 아래의 캘린더 아이콘을 클릭하여 설정해주세요.",
        ]}
        onClose={() => setIsGuidelineOpen(false)}
      />
    )}
    </>
  );
}

function getPeriodValidationMessage(startDate: string, endDate: string, earliestStartDate: string): string {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  const earliestStart = parseDate(earliestStartDate);
  if (!start || !end || !earliestStart) return "시작일과 종료일을 선택해 주세요.";
  if (start.getTime() < earliestStart.getTime()) return "프로모션 시작일은 오늘 이후 날짜만 선택할 수 있습니다.";
  if (start.getDay() !== 1) return "시작일은 월요일로만 지정할 수 있습니다.";
  if (end.getDay() !== 0) return "종료일은 일요일로만 지정할 수 있습니다.";
  if (end.getTime() < start.getTime()) return "종료일은 시작일 이후여야 합니다.";
  const days = Math.floor((end.getTime() - start.getTime()) / 86_400_000) + 1;
  return days % 7 === 0 ? "" : "프로모션 기간은 월요일부터 일요일까지 1주 단위로만 선택할 수 있습니다.";
}

function parseDate(value: string): Date | null {
  const [year, month, day] = value.split("-").map(Number);
  return year && month && day ? new Date(year, month - 1, day) : null;
}

function createCalendarDays(selectedDate: Date | null): Array<{ key: string; label: string; date: Date }> {
  const basis = selectedDate ?? createKoreaCalendarDate(new Date());
  const first = new Date(basis.getFullYear(), basis.getMonth(), 1);
  const firstVisible = new Date(first);
  firstVisible.setDate(first.getDate() - first.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(firstVisible);
    date.setDate(firstVisible.getDate() + index);
    return { date, key: localDate(date), label: String(date.getDate()) };
  });
}

function getScheduleValidationMessage(
  start: Date | null,
  end: Date | null,
  schedule: PromotionMonthlySchedule | null,
  today: Date,
  isScheduleLoading: boolean,
): string {
  if (!start || !end) return "";
  if (start.getTime() <= today.getTime()) return "프로모션은 오늘 이후 날짜부터 신청할 수 있습니다.";
  if (isScheduleLoading) return "프로모션 스케줄을 불러오는 중입니다.";
  if (!schedule) return "프로모션 스케줄을 불러오지 못했습니다. 다시 시도해 주세요.";

  for (let date = new Date(start); date <= end; date = addDays(date, 1)) {
    if (!isSelectableDate(date, schedule, today)) {
      return "선택한 기간에는 신청할 수 없는 주간이 포함되어 있습니다.";
    }
  }
  return "";
}

function dayClassName(date: Date, month: string, start: Date | null, end: Date | null, schedule: PromotionMonthlySchedule | null, today: Date): string | undefined {
  if (!isSameMonth(date, month)) return "is-outside";
  const classes: string[] = [];
  if (isInRange(date, start, end)) classes.push("is-selected");
  if (isSelectableDate(date, schedule, today)) classes.push("is-available");
  else classes.push("is-unavailable");
  if (isToday(date)) classes.push("is-today");
  return classes.length ? classes.join(" ") : undefined;
}

function isSameMonth(date: Date, month: string): boolean { return localDate(date).slice(0, 7) === month; }
function isInRange(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) return false;
  const time = date.getTime();
  return time >= start.getTime() && time <= end.getTime();
}
function isSelectableDate(date: Date, schedule: PromotionMonthlySchedule | null, today: Date): boolean {
  if (!schedule || date.getTime() <= today.getTime()) return false;
  const value = localDate(date);
  return schedule.weeks.some((week) => week.available && value >= week.startDate && value <= week.endDate);
}

function isWeekStartSelectable(date: Date, schedule: PromotionMonthlySchedule | null, today: Date): boolean {
  if (date.getDay() !== 1 || !isSelectableDate(date, schedule, today)) return false;
  const week = schedule?.weeks.find((item) => item.startDate === localDate(date));
  return week?.available === true;
}

function selectWeek(
  date: Date,
  schedule: PromotionMonthlySchedule | null,
  today: Date,
  setSelectedStartDate: (value: string) => void,
  setSelectedEndDate: (value: string) => void,
) {
  if (!isWeekStartSelectable(date, schedule, today)) return;
  setSelectedStartDate(localDate(date));
  setSelectedEndDate(localDate(addDays(date, 6)));
}
function showDateValidationError(message: string) {
  showStandardResponseError({ code: "VALID-ERROR", message, status: 400 });
}
function formatMonth(month: string): string {
  const [year, value] = month.split("-");
  return `${year}년 ${Number(value)}월`;
}
function isToday(date: Date): boolean { return localDate(date) === toKoreaDateInputValue(new Date()); }
function addDays(date: Date, days: number): Date {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}
function localDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
