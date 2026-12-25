export type Role = "USER" | "ADMIN";

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

// What the AI writes about one check.
export type Report = {
  byAi: boolean;
  summary: string;
  details: string;
  causes: string[];
  fixes: { title: string; how: string }[];
};
