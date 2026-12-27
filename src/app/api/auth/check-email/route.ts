import { fail, ok, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/utils";
import { emailProblem } from "@/lib/email-check";
import { emailSchema } from "@/lib/validators/auth";

/** Used by the forms to tell people right away that an email is not accepted (temporary mail, domain that cannot receive mail). */
export async function POST(req: Request) {
  if (!rateLimit(`check-email:${clientIp(req)}`, 60, 10 * 60 * 1000).ok) return fail("Too many requests. Try again shortly.", 429);
  const body = (await readJson(req)) as { email?: unknown };
  const parsed = emailSchema.safeParse(body?.email);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Enter a valid email", 400, { email: parsed.error.issues[0]?.message || "Enter a valid email" });
  const problem = await emailProblem(parsed.data);
  if (problem) return fail(problem, 400, { email: problem });
  return ok("Email looks good");
}
