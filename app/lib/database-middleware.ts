import type { MiddlewareFunction } from "react-router";
import { getDatabase } from "./database-adapter";

// Middleware to inject database adapter into context for self-hosting compatibility
export const databaseMiddleware: MiddlewareFunction = async (args, next) => {
  const { context } = args;
  
  // If already has Cloudflare DB, pass through unchanged
  if (context?.cloudflare?.env?.DB) {
    return next();
  }
  
  // For self-hosting, inject database adapter that mimics Cloudflare's API
  const dbAdapter = getDatabase(context);
  
  // Modify context to include the database adapter in Cloudflare's expected structure
  args.context = {
    ...context,
    cloudflare: {
      env: {
        DB: dbAdapter
      }
    }
  };
  
  return next();
};