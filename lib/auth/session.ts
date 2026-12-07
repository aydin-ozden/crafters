import "server-only";
import { cookies } from "next/headers";
import { getIronSession, type IronSession, type SessionOptions } from "iron-session";

export interface SessionData {
  userId?: string;
}

const DEV_FALLBACK_SECRET =
  "salvage-dev-only-insecure-session-secret-do-not-use-in-production-32ch-min";

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET ?? DEV_FALLBACK_SECRET,
  cookieName: "salvage_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
};

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}
