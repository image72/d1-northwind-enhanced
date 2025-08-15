import { redirect } from "react-router";
import type { Route } from "./+types/logout";
import { clearSessionCookie } from "~/lib/session";

export async function action({ request }: Route.ActionArgs) {
  return redirect("/login", {
    headers: {
      "Set-Cookie": clearSessionCookie()
    }
  });
}

export async function loader() {
  return redirect("/login", {
    headers: {
      "Set-Cookie": clearSessionCookie()
    }
  });
}