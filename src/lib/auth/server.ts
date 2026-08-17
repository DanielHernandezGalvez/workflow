import "server-only";
import { auth } from "./config";
import type { Session, User } from "./config";

/**
 * Obtiene la sesión actual del usuario desde el servidor
 * Solo usar en server components o server actions
 */
export async function getCurrentSession(headers: Headers): Promise<Session | null> {
  const session = await auth.api.getSession({ headers });
  return session;
}

/**
 * Obtiene el usuario actual desde el servidor
 * Solo usar en server components o server actions
 */
export async function getCurrentUser(headers: Headers): Promise<User | null> {
  const session = await getCurrentSession(headers);
  return session?.user || null;
}
