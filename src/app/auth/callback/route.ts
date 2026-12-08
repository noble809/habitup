import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Where Supabase sends people back to the app, with a PKCE `code`:
 * - Google sign-in (`?next=`)
 * - the default "Confirm signup" email (`?flow=signup`)
 * - the default "Reset password" email (`?flow=recovery`)
 *
 * Swapping the code for a session needs the code-verifier cookie, so it only
 * works in the browser that started the flow. When it fails:
 * - signup: Supabase already confirmed the email before redirecting here, so
 *   the user just needs to sign in.
 * - recovery: there's no way to set a password without a session, so send
 *   them back to request a new link on this device.
 * An expired or reused link arrives with `error`/`error_code` instead of a code.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const flow = searchParams.get("flow");
  const code = searchParams.get("code");
  const nextParam = flow === "recovery" ? "/reset-password" : (searchParams.get("next") ?? "/");
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }

  if (flow === "signup") {
    return NextResponse.redirect(code ? `${origin}/login?notice=confirmed` : `${origin}/login?error=link`);
  }
  if (flow === "recovery") return NextResponse.redirect(`${origin}/forgot-password?error=link`);
  return NextResponse.redirect(`${origin}/login?error=callback`);
}
