import { promises as dns } from "dns";
import { DISPOSABLE_DOMAINS } from "@/lib/disposable-domains";

/** Throwaway inbox providers. Sign-ups from these are refused so every account has a real, lasting email address. */
const DISPOSABLE = new Set(DISPOSABLE_DOMAINS);

export function emailDomain(email: string) {
  return email.trim().toLowerCase().split("@").pop() || "";
}

export function isDisposableEmail(email: string) {
  const parts = emailDomain(email).split(".");
  // checks the domain and its parents (x.mailinator.com is blocked because mailinator.com is)
  for (let i = 0; i < parts.length - 1; i += 1) if (DISPOSABLE.has(parts.slice(i).join("."))) return true;
  return false;
}

/**
 * Checks that the address can receive mail: the domain must exist and accept email (MX, or a plain A record as a fallback).
 * Only a clear "this domain does not exist" answer blocks the sign-up; a slow or failing DNS lookup lets the person through.
 */
export async function domainAcceptsMail(email: string) {
  const domain = emailDomain(email);
  if (!domain.includes(".")) return false;
  const lookup = async () => {
    try {
      const records = await dns.resolveMx(domain);
      if (records.length) return true;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "ENODATA" && code !== "ENOTFOUND") return true;
    }
    try {
      const addresses = await dns.resolve4(domain);
      return addresses.length > 0;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      return code !== "ENODATA" && code !== "ENOTFOUND";
    }
  };
  return Promise.race([lookup(), new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 2500))]);
}

/** Returns a message to show under the email field, or null when the address is acceptable. */
export async function emailProblem(email: string): Promise<string | null> {
  if (isDisposableEmail(email)) return "Temporary email addresses are not allowed. Please use your Gmail, Yahoo, Outlook or work email.";
  if (!(await domainAcceptsMail(email))) return "This email domain cannot receive mail. Please check the spelling or use another email.";
  return null;
}
