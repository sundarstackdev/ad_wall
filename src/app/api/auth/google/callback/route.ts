import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { establishSession, hashPassword, toSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { GOOGLE_STATE_COOKIE, googleConfigured, googleProfileFromCode } from "@/lib/google";
import { rateLimit } from "@/lib/rate-limit";
import { randomToken } from "@/lib/tokens";
import { appUrl, clientIp, safeRedirect } from "@/lib/utils";

/** Step 2: Google sends the visitor back here with a code. We sign them in, or create the account on first use. */
export async function GET(req: Request) {
  const ip = clientIp(req);
  const fail = (code: string) => {
    const res = NextResponse.redirect(`${appUrl()}/login?google=${code}`);
    res.cookies.set(GOOGLE_STATE_COOKIE, "", { path: "/", maxAge: 0 });
    return res;
  };
  if (!rateLimit(`gcb:${ip}`, 20, 15 * 60 * 1000).ok) return fail("busy");
  if (!googleConfigured()) return fail("off");

  const params = new URL(req.url).searchParams;
  if (params.get("error")) return fail("cancelled");
  const code = params.get("code") || "";
  const state = params.get("state") || "";
  const saved = (await cookies()).get(GOOGLE_STATE_COOKIE)?.value || "";
  const [savedState, ...rest] = saved.split("|");
  if (!code || !state || !savedState || savedState !== state) return fail("expired");

  const profile = await googleProfileFromCode(code);
  if (!profile) return fail("failed");

  await dbConnect();
  let user = await User.findOne({ email: profile.email });
  let created = false;
  if (user) {
    if (user.deletedAt || user.status === "blocked") return fail("blocked");
    if (user.status === "pending") {
      // They started an email sign-up but never finished; Google proves the address, so this finishes it.
      user.status = "active";
      user.set("resetTokenHash", undefined);
      user.set("resetExpires", undefined);
    }
    if (!user.emailVerified) user.emailVerified = true; // Google already proved they own this address
    if (!user.avatar && profile.picture) user.avatar = profile.picture;
    user.lastLoginAt = new Date();
    await user.save();
  } else {
    user = await User.create({
      name: profile.name,
      email: profile.email,
      passwordHash: await hashPassword(randomToken()), // never used; they can set one later with "Forgot password"
      role: "customer",
      status: "active",
      emailVerified: true,
      avatar: profile.picture,
      lastLoginAt: new Date(),
    });
    created = true;
  }
  const session = toSession(user);
  await establishSession(session, "customer", true);
  await audit(session.id, created ? "register" : "login", user.email, { via: "google" }, ip);

  const res = NextResponse.redirect(`${appUrl()}${safeRedirect(rest.join("|"), "/")}`);
  res.cookies.set(GOOGLE_STATE_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
