export type Role = "USER" | "ADMIN";

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
};
