import type { User } from "@/generated/prisma/client";
import type { CurrentUser } from "./types";

export type SafeUser = Omit<User, "passwordHash">;

// Only these four fields ever reach the browser.
export function toCurrentUser(user: SafeUser): CurrentUser {
  const { id, name, email, role } = user;
  return { id, name, email, role };
}
