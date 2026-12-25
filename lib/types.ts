export type Role = "USER" | "ADMIN";

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}
