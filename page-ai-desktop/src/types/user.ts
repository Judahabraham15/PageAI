import type { ID } from "./common";

export interface User {
  id: ID;
  name: string;
  email: string;
  avatarInitial: string;
  school?: string;
  createdAt: string;
  lastActiveAt?: string;
}
