import { NextResponse } from "next/server";
import { cookieBase } from "@/lib/constants";
import { GOOGLE_STATE_COOKIE, googleClientId, googleConfigured, googleRedirectUri } from "@/lib/google";
import { rateLimit } from "@/lib/rate-limit";
import { randomToken } from "@/lib/tokens";
import { appUrl, clientIp, safeRedirect } from "@/lib/utils";

/** Step 1: send the visitor to Google's account chooser. */
export async function GET(req: Request) {
  const back = (code: string) => NextResponse.redirect(`${appUrl()}/login?google=${code}`);
  if (!rateLimit(`gstart:${clientIp(req)}`, 20, 15 * 60 * 1000).ok) return back("busy");
  if (!googleConfigured()) return back("off");
  const next = safeRedirect(new URL(req.url).searchParams.get("next"), "/");
  const state = randomToken();
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: googleClientId(),
    redirect_uri: googleRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  }).toString();
  const res = NextResponse.redirect(url.toString());
  res.cookies.set(GOOGLE_STATE_COOKIE, `${state}|${next}`, { ...cookieBase(), maxAge: 600 });
  return res;
}
