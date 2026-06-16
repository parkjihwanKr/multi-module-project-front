import type { UserRole } from "./role";

export type MyInfo = {
  name: string;
  nickname: string;
  phoneNumber: string;
  address: string;
  email: string;
  role?: UserRole;
};
