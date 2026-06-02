import type { MemeItem } from "../../memeemojis/types";

export async function getMemeList(): Promise<MemeItem[]> {
  await new Promise((resolve) => window.setTimeout(resolve, 120));

  return [
    { id: "ha-ssi", label: "하~씨" },
    { id: "heogeodeong", label: "허거덩거덩스" },
    { id: "life-hard", label: "인생은 원래 힘든 거야" },
    { id: "queen-never-cry", label: "Queen never cry" },
    { id: "dopamine-addict", label: "도파민 중독" },
    { id: "cat-typing", label: "고양이 타자치는 중" },
    { id: "no-thoughts", label: "아무 생각 없음" },
    { id: "this-is-fine", label: "This is fine" },
    { id: "legendary-exit", label: "전설의 퇴장" },
    { id: "mental-breakdown", label: "멘탈 나감" },
    { id: "monday-again", label: "또 월요일" },
    { id: "i-am-tired", label: "나 너무 지쳤어" },
  ];
}