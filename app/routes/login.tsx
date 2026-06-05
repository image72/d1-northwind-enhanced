import { Form, redirect, useActionData, Link, useSearchParams } from "react-router";
import type { Route } from "./+types/login";
import type { LoginActionData } from "~/types/loader-data";
import { validateEmail, verifyPassword } from "~/lib/auth";
import { createSession, createSessionCookie } from "~/lib/session";
import { SQL_QUERIES } from "~/lib/queries";

export async function action({ request, context }: Route.ActionArgs): Promise<LoginActionData | Response> {
  const formData = await request.formData();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  // Get redirect URL from search params
  const url = new URL(request.url);
  const redirectTo = url.searchParams.get("redirect") || "/dash";

  // Validation
  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  if (!validateEmail(email)) {
    return { error: "Please enter a valid email address" };
  }

  try {
    // Check if user exists using centralized query
    const user = await context.cloudflare.env.DB.prepare(
      SQL_QUERIES.USER.FIND_BY_EMAIL
    ).bind(email).first();

    if (!user) {
      return { error: "Invalid email or password" };
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password_hash);
    if (!isValidPassword) {
      return { error: "Invalid email or password" };
    }

    // Create session and set cookie
    const sessionToken = createSession(user.id);
    
    return redirect(redirectTo, {
      headers: {
        "Set-Cookie": createSessionCookie(sessionToken)
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    return { error: "An error occurred during login" };
  }
}

export default function Login() {
  const actionData = useActionData<typeof action>();
  const [searchParams] = useSearchParams();
  const registered = searchParams.get("registered");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
        </div>
        <Form className="mt-8 space-y-6" method="post">
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Email address"
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Password"
              />
            </div>
          </div>

          {registered && (
            <div className="text-green-600 text-sm text-center">
              Registration successful! Please sign in.
            </div>
          )}

          {actionData?.error && (
            <div className="text-red-600 text-sm text-center">
              {actionData.error}
            </div>
          )}

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Sign in
            </button>
          </div>

          <div className="text-center">
            <Link
              to="/register"
              className="font-medium text-indigo-600 hover:text-indigo-500"
            >
              Don't have an account? Sign up
            </Link>
          </div>
        </Form>
      </div>
    </div>
  );
}