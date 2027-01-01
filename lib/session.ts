import jwt from "jsonwebtoken";

export const SESSION_COOKIE = "admin_session";
export const SESSION_SECONDS = 24 * 60 * 60;

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("SESSION_SECRET wajib diisi, minimal 32 byte");
  }
  return secret;
}

export function createSession() {
  return jwt.sign({ role: "admin" }, getSecret(), {
    algorithm: "HS256",
    expiresIn: SESSION_SECONDS,
  });
}

export function isValidSession(token: string | undefined) {
  if (!token) return false;
  try {
    const payload = jwt.verify(token, getSecret(), { algorithms: ["HS256"] });
    return typeof payload === "object" && payload.role === "admin";
  } catch {
    return false;
  }
}
