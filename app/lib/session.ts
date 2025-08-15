// Simple session management using cookies
export function createSession(userId: number): string {
  // In production, use proper JWT or secure session tokens
  const sessionData = {
    userId,
    timestamp: Date.now()
  };
  return btoa(JSON.stringify(sessionData));
}

export function getSessionFromRequest(request: Request): { userId: number } | null {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;

  const cookies = Object.fromEntries(
    cookieHeader.split('; ').map(cookie => {
      const [name, value] = cookie.split('=');
      return [name, decodeURIComponent(value)];
    })
  );

  const sessionToken = cookies.session;
  if (!sessionToken) return null;

  try {
    const sessionData = JSON.parse(atob(sessionToken));
    // Check if session is less than 24 hours old
    if (Date.now() - sessionData.timestamp > 24 * 60 * 60 * 1000) {
      return null;
    }
    return { userId: sessionData.userId };
  } catch {
    return null;
  }
}

export function createSessionCookie(sessionToken: string): string {
  return `session=${encodeURIComponent(sessionToken)}; HttpOnly; Path=/; Max-Age=${24 * 60 * 60}; SameSite=Strict`;
}

export function clearSessionCookie(): string {
  return `session=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict`;
}