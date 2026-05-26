import type { MemeItem } from "../types";

export async function getMemeList(): Promise<MemeItem[]> {
  await new Promise((resolve) => window.setTimeout(resolve, 120));

  return [
    { id: "ha-ssi", label: "하~씨" },
    { id: "heogeodeong", label: "허거덩거덩스" },
    { id: "life-hard", label: "인생은 원래 힘든 거야" },
    { id: "queen-never-cry", label: "Queen never cry" },
  ];
}
