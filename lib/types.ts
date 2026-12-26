// What we measured on one visit
export interface Facts {
  status: "UP" | "SLOW" | "DOWN";
  statusCode: number | null;
  totalMs: number;
  sizeKb: number;
  https: boolean;
  compressed: boolean;
  safeHeaders: boolean; // only saved, not used for the score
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
