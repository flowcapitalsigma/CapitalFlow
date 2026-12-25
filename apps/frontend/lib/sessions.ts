// lib/session.ts


import Cookies from 'js-cookie';

const SESSION_COOKIE_NAME = "capital_session_id";

export function getOrCreateSessionId(): string {
  let sessionId = Cookies.get(SESSION_COOKIE_NAME);
  
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    // Guardamos la cookie por 30 días
    Cookies.set(SESSION_COOKIE_NAME, sessionId, { expires: 30, sameSite: 'lax' });
  }
  return sessionId;
}