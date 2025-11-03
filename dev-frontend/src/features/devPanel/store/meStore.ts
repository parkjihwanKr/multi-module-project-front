import {create} from "zustand";
import {apiMyInfo} from "../api/users/users.ts";

export type Me = {
  id?: string; nickname?:string; name?:string;
  address?: string; phoneNumber?: string; ver: number; role?: string;};

type MeState = {
  me: Me | null;
  setMe: (m: Me | null) => void;
  refreshMe: () => Promise<void>;
};

export const useMeStore = create<MeState>((set) => ({
  me: null,
  setMe: (m) => set({ me: m }),
  refreshMe: async () => {
    const res = await apiMyInfo();
    if (res.ok) set({ me: (res.data as Me) ?? null });
    else set({ me: null });
  },
}));
