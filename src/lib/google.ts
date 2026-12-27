import { appUrl } from "@/lib/utils";

export const GOOGLE_STATE_COOKIE = "tp_gstate";

export const googleClientId = () => process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
export const googleConfigured = () => Boolean(googleClientId() && process.env.GOOGLE_CLIENT_SECRET);
export const googleRedirectUri = () => `${appUrl()}/api/auth/google/callback`;

export type GoogleProfile = { email: string; name: string; picture: string };

/** Swaps the one-time code Google sent back for the person's verified profile. Returns null if anything is off. */
export async function googleProfileFromCode(code: string): Promise<GoogleProfile | null> {
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: googleClientId(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        redirect_uri: googleRedirectUri(),
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });
    if (!tokenRes.ok) return null;
    const { access_token: accessToken } = (await tokenRes.json()) as { access_token?: string };
    if (!accessToken) return null;
    const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store" });
    if (!infoRes.ok) return null;
    const info = (await infoRes.json()) as { email?: string; email_verified?: boolean; name?: string; picture?: string };
    if (!info.email || info.email_verified !== true) return null;
    const email = info.email.trim().toLowerCase();
    return { email, name: (info.name || email.split("@")[0] || "Member").trim().slice(0, 80), picture: info.picture || "" };
  } catch {
    return null;
  }
}
