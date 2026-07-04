import { cookies } from "next/headers";
import { getUserBySession, toPublicUser } from "@/lib/db";

export const SESSION_COOKIE = "session";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const user = await getUserBySession(cookieStore.get(SESSION_COOKIE)?.value);
  return user ? toPublicUser(user) : null;
}
