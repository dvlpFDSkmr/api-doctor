// Our limits. Used for the score and shown in the report.
export const MAX_MS = 2000; // 2 seconds
export const MAX_KB = 100; // only the HTML file, without pictures

// What we measured on one visit
export interface Facts {
  status: "UP" | "SLOW" | "DOWN";
  statusCode: number | null;
  totalMs: number;
  sizeKb: number;
  https: boolean;
  compressed: boolean;
  score: number;
}

// What the AI writes
export interface Report {
  byAi: boolean;
  summary: string;
  causes: string[];
  fixes: { title: string; how: string }[];
}

// One visit, as it is saved in the database
export interface Check extends Facts {
  id: number;
  report: Report;
  createdAt: string;
}

export interface Monitor {
  id: number;
  name: string;
  url: string;
  checks: Check[]; // newest first
}
