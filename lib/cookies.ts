import { TOKEN_MAX_AGE_SECONDS } from "./jwt";

// cookie name
export const AUTH_COOKIE = "apidoctor_token";

function buildCookie(value: string, maxAge: number): string {
  const parts = [`${AUTH_COOKIE}=${value}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${maxAge}`];
  // push secure on prod
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  return parts.join("; ");
}

export const buildAuthCookie = (token: string) => buildCookie(token, TOKEN_MAX_AGE_SECONDS);
export const buildClearCookie = () => buildCookie("", 0);
