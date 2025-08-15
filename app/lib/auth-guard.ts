import { redirect } from "react-router";
import { getSessionFromRequest } from "./session";

export async function requireAuth(request: Request, redirectTo?: string) {
  const session = getSessionFromRequest(request);
  
  if (!session) {
    const url = new URL(request.url);
    const currentPath = url.pathname;
    
    // Don't redirect if already on auth pages
    if (currentPath === '/login' || currentPath === '/register') {
      return null;
    }
    
    // Redirect to login with the current page as return URL
    const loginUrl = redirectTo 
      ? `/login?redirect=${encodeURIComponent(redirectTo)}`
      : `/login?redirect=${encodeURIComponent(currentPath)}`;
    
    throw redirect(loginUrl);
  }
  
  return session;
}

export async function getCurrentUser(request: Request, db: any) {
  const session = getSessionFromRequest(request);
  
  if (!session) {
    return null;
  }
  
  try {
    const user = await db.prepare(
      "SELECT id, name, email FROM User WHERE id = ?"
    ).bind(session.userId).first();
    
    return user;
  } catch (error) {
    console.error("Error fetching current user:", error);
    return null;
  }
}

export function isPublicRoute(pathname: string): boolean {
  const publicRoutes = ['/login', '/register', '/'];
  return publicRoutes.includes(pathname);
}