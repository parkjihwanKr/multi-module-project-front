import {create} from "zustand";
import {apiMyInfo} from "../api/users/users.ts";

export type Me = {
  id?: string; nickname?:string; name?:string;
  address?: string; phoneNumber?: string;
  ver: number; role?: string; sub?: string};

type MeState = {
  me: Me | null;
  setMe: (m: Me | null) => void;
  refreshMe: () => Promise<void>;
};

function normalizeMyInfo(res: any): Me | null {
  if (!res) return null;
  // 1) { ok, user: {...} }
  if (res.user && typeof res.user === "object") return res.user as Me;
  // 2) { ok, data: { user: {...} } }
  if (res.data?.user && typeof res.data.user === "object") return res.data.user as Me;
  // 3) { ok, data: {...} }
  if (res.data && typeof res.data === "object") return res.data as Me;
  // 4) 그 외 방어
  return null;
}

export const useMeStore = create<MeState>((set) => ({
  me: null,
  setMe: (m) => set({ me: m }),
  refreshMe: async () => {
    const res = await apiMyInfo();
    if (res?.ok) {
      const me = normalizeMyInfo(res);
      set({ me });
    } else {
      set({ me: null });
    }
  },
}));