import { z } from "zod";
import { fail, ok, readJson } from "@/lib/http";
import { requireAdmin } from "@/lib/guards";
import { clientIp } from "@/lib/utils";
import { saveAd } from "@/lib/services/ads";
import { moderateAd } from "@/lib/services/admin-ops";
import { adInputSchema } from "@/lib/validators/ad";
import { bustCache } from "@/lib/cache";

const schema = adInputSchema.and(z.object({ publish: z.boolean().default(true) }));

/** An admin posts an ad for someone (a shop owner who called, a walk-in...). It is owned by the admin account and, unless asked otherwise, goes live straight away. */
export async function POST(req: Request) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Check the form", 400);
  const { publish, ...body } = parsed.data;
  const result = await saveAd(guard.session, { ...body, website: "" });
  if (result.status >= 400) return fail(result.message, result.status, result.errors);
  const id = (result.data as { id?: string } | undefined)?.id;
  if (id && publish) await moderateAd(guard.session, id, "approve", "", clientIp(req));
  bustCache();
  return ok(publish ? "Ad created and published" : "Ad created and waiting in the moderation queue", result.data, 201);
}
