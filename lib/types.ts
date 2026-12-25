export type Role = "USER" | "ADMIN";

// What the AI writes about one check.
export type Report = {
  byAi: boolean;
  summary: string;
  details: string;
  causes: string[];
  fixes: { title: string; how: string }[];
};

// One visit to a website.
export interface Check {
  id: number;
  status: "UP" | "SLOW" | "DOWN";
  statusCode: number | null;
  totalMs: number;
  sizeKb: number;
  https: boolean;
  compressed: boolean;
  safeHeaders: boolean;
  score: number;
  report: Report;
  createdAt: string;
}

export interface Monitor {
  id: number;
  name: string;
  url: string;
  checks: Check[]; // newest first
}

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}
