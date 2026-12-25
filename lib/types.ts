export type Role = "USER" | "ADMIN";

export type CheckStatus = "UP" | "SLOW" | "DOWN";

// What the user may choose about a monitor.
export interface MonitorInput {
  name: string;
  url: string;
  expectedStatus: number;
  slowMs: number;
}

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}
