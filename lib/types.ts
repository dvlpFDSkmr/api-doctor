export type Role = "USER" | "ADMIN";

export type CheckStatus = "UP" | "SLOW" | "DOWN";

// One visit to a website.
export interface CheckDTO {
  id: number;
  status: CheckStatus;
  statusCode: number | null;
  firstByteMs: number | null;
  totalMs: number;
  score: number;
  error: string | null;
  https: boolean;
  redirected: boolean;
  sizeKb: number;
  compression: string | null;
  caching: string | null;
  missingHeaders: string[];
  createdAt: string;
}

export interface MonitorDTO {
  id: number;
  name: string;
  url: string;
  isPaused: boolean;
  checks: CheckDTO[]; // newest first
}

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}
