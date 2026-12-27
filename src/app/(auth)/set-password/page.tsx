import type { Metadata } from "next";
import Link from "next/link";
import { Clock } from "lucide-react";
import { AuthPanel } from "@/components/customer/auth-panel";
import { dbConnect } from "@/lib/db";
import { sha256 } from "@/lib/tokens";
import { User } from "@/models/User";

export const metadata: Metadata = { title: "Create your password", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = (await searchParams).token || "";
  let valid = false;
  if (token.length >= 20) {
    await dbConnect();
    const user = await User.findOne({ resetTokenHash: sha256(token), status: "pending", deletedAt: null }).select("+resetTokenHash resetExpires").lean();
    valid = Boolean(user?.resetExpires && new Date(user.resetExpires).getTime() > Date.now());
  }
  if (valid) return <AuthPanel mode="setup" portal="customer" token={token} />;
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-card p-8 text-center shadow-xl">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-amber-700"><Clock className="h-7 w-7" /></span>
        <h1 className="mt-4 font-display text-2xl font-bold">This link has expired</h1>
        <p className="mt-2 text-sm text-muted-foreground">Sign-up links work for 24 hours and only once. Enter your details again and we will email you a new link. If you already created your password, just sign in.</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/register" className="rounded-lg bg-[#e8620c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#d4570a]">Get a new link</Link>
          <Link href="/login" className="rounded-lg border px-5 py-2.5 text-sm font-semibold transition hover:bg-muted">Sign in</Link>
        </div>
      </div>
    </main>
  );
}
