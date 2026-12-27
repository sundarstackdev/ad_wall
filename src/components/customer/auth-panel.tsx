"use client";

import { AuthBackdrop } from "@/components/customer/auth-wall";
import { BrandLogo } from "@/components/shared/brand-logo";
import { WelcomeOverlay } from "@/components/customer/welcome-overlay";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Phone, UserRound } from "lucide-react";
import { toast } from "@/components/shared/feedback";
import { z } from "zod";
import { api } from "@/lib/client";
import { forgotSchema, loginSchema, passwordScore, resetSchema, signupSchema } from "@/lib/validators/auth";
import { RingSpinner } from "@/components/shared/ring-spinner";

const GOOGLE_ON = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);
const GOOGLE_MESSAGES: Record<string, string> = {
  cancelled: "Google sign-in was cancelled. You can try again or use your email.",
  expired: "That Google sign-in expired. Please try again.",
  failed: "We could not confirm your Google account. Please try again or use your email.",
  blocked: "This account is disabled. Contact support if you think this is a mistake.",
  busy: "Too many attempts. Please wait a few minutes and try again.",
  off: "Google sign-in is not available right now. Please use your email.",
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 010-9.4l-7.9-6.1a24 24 0 000 21.6l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

/** One-tap sign-in / sign-up: Google asks which Gmail to use, then we create or open the account. */
function GoogleButton({ next, register }: { next?: string; register: boolean }) {
  if (!GOOGLE_ON) return null;
  return (
    <div className="mt-3">
      <a href={`/api/auth/google/start?next=${encodeURIComponent(next || "/")}`} className="group flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#dadce0] bg-white text-[15px] font-semibold text-[#3c4043] shadow-sm transition hover:border-[#c6c9cc] hover:bg-[#f8f9fa] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 active:scale-[0.99]">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white"><GoogleIcon /></span> {register ? "Sign up with Google" : "Continue with Google"}
      </a>
      {register && <p className="mt-1.5 text-center text-xs text-muted-foreground">By continuing you accept the <Link className="underline" href="/terms">terms</Link> and <Link className="underline" href="/privacy">privacy policy</Link>.</p>}
      <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or use your email<span className="h-px flex-1 bg-border" /></div>
    </div>
  );
}

const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm font-medium text-rose-600 dark:text-rose-300">{message}</p>;
}

function AuthForm({
  mode,
  portal,
  next,
  token,
  onSwitch,
}: {
  mode: "login" | "register" | "forgot" | "reset" | "setup";
  portal: "customer" | "admin";
  next?: string;
  token?: string;
  onSwitch?: (tab: "login" | "register") => void;
}) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [pending, setPending] = useState(false);
  const [welcome, setWelcome] = useState<{ name: string } | null>(null);
  const [sent, setSent] = useState<{ email: string; payload: unknown } | null>(null);
  const [left, setLeft] = useState(0);
  const base = portal === "admin" ? "/api/admin/auth" : "/api/auth";
  const home = portal === "admin" ? "/admin" : next || "/";
  const schema = mode === "register" ? signupSchema : mode === "forgot" ? forgotSchema : mode === "reset" || mode === "setup" ? resetSchema : loginSchema;
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: (mode === "reset" || mode === "setup" ? { token, password: "", confirmPassword: "" } : mode === "register" ? { acceptTerms: false, phone: "", website: "" } : { remember: true, website: "" }) as never,
  });
  const password = String(form.watch("password" as never) || "");
  const score = passwordScore(password);
  const emailField = form.register("email" as never);

  /** Tells the person straight away, when they leave the field, that this email is not accepted (temporary mail, unknown domain). */
  async function checkEmail(value: string) {
    if (mode !== "register") return;
    const email = value.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return;
    const result = await api("/api/auth/check-email", { method: "POST", body: JSON.stringify({ email }) });
    if (!result.success) form.setError("email" as never, { message: result.errors?.email || result.message });
  }

  async function onSubmit(values: z.infer<typeof schema>) {
    setPending(true);
    const path = mode === "login" ? "login" : mode === "register" ? "register" : mode === "forgot" ? "forgot-password" : "reset-password";
    const endpoint = mode === "register" ? "/api/auth/register" : mode === "setup" ? "/api/auth/complete-signup" : `${base}/${path}`;
    const result = await api(endpoint, { method: "POST", body: JSON.stringify(values) });
    setPending(false);
    if (result.errors) {
      Object.entries(result.errors).forEach(([key, message]) => form.setError(key as never, { message }));
    }
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    if (mode === "register") {
      setSent({ email: String((values as { email?: string }).email || ""), payload: values });
      setLeft(60);
      return;
    }
    if (mode === "login" || mode === "setup") {
      const who = (result.data as { user?: { name?: string } } | undefined)?.user?.name || "";
      setWelcome({ name: who });
      setTimeout(() => {
        router.push(home);
        router.refresh();
      }, 1700);
      return;
    }
    toast.success(result.message);
    if (mode === "forgot") return;
    if (mode === "reset") router.push(portal === "admin" ? "/admin/login?reset=1" : "/login?reset=1");
    else router.push(home);
    router.refresh();
  }

  useEffect(() => {
    if (!left) return;
    const timer = setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  async function resend() {
    if (!sent) return;
    const result = await api("/api/auth/register", { method: "POST", body: JSON.stringify(sent.payload) });
    if (!result.success) toast.error(result.message);
    else {
      toast.success("We sent the link again.");
      setLeft(60);
    }
  }

  const admin = portal === "admin";
  const field = "auth-field h-11 w-full rounded-lg border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition hover:border-foreground/30 focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:outline-none";
  const labelClass = "auth-field-wrap block";
  const legend = "mb-1.5 block text-sm font-medium text-foreground";
  const title = mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : mode === "setup" ? "Create your password" : mode === "forgot" ? "Forgot password" : "Choose a new password";
  const subtitle = mode === "login" ? (admin ? "Sign in to manage ads, local pros and reports." : "Sign in to post ads and manage your listings.") : mode === "register" ? "Post your first ad or list your trade in a few minutes." : mode === "setup" ? "Your email is confirmed. Choose a password to finish." : mode === "forgot" ? "We will email you a link to set a new password." : "Pick a strong password you have not used elsewhere.";
  const iconClass = "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground";
  const withIcon = `${field} pl-10`;
  const reg = mode === "register";
  const wide = reg ? "sm:col-span-2" : "";
  const strength = (
    <div className={reg ? "self-end pb-1" : ""}>
      <div className="grid grid-cols-4 gap-1">
        {[0, 1, 2, 3].map((index) => <div key={index} className={`h-1.5 rounded-full transition-colors ${score > index ? "bg-emerald-500" : "bg-muted"}`} />)}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{labels[score]}. Use 8 or more characters with upper and lower case letters, a number and a symbol.</p>
    </div>
  );
  return (
    <>
      {sent ? (
        <div className="py-4 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary"><Mail className="h-7 w-7" /></span>
          <h1 className="mt-4 font-display text-xl font-bold text-foreground sm:text-2xl">Check your email</h1>
          <p className="mt-2 text-sm text-muted-foreground">We sent a link to <span className="font-semibold text-foreground">{sent.email}</span>. Open it to confirm your email and choose your password. The link works for 24 hours.</p>
          <p className="mt-2 text-xs text-muted-foreground">Cannot find it? Look in your spam or promotions folder.</p>
          <div className="mt-5 flex flex-col items-center gap-2 text-sm">
            <button type="button" disabled={left > 0} onClick={resend} className="rounded-lg border px-4 py-2 font-semibold transition hover:bg-muted disabled:opacity-60">{left > 0 ? `Send again in ${left}s` : "Send the link again"}</button>
            <button type="button" className="font-medium text-primary underline-offset-4 hover:underline" onClick={() => setSent(null)}>Use a different email</button>
          </div>
        </div>
      ) : (
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="relative">
          <div className="text-center">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-foreground">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          </div>

          {portal === "customer" && (mode === "login" || mode === "register") && <GoogleButton next={next} register={mode === "register"} />}
          <div className={reg ? "mt-4 grid gap-x-4 gap-y-2.5 sm:grid-cols-2" : "mt-5 space-y-4"}>
            <input tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" {...form.register("website" as never)} />
            {mode === "register" && (
              <label className={`${labelClass}`}><span className={legend}>Full name</span>
                <span className="relative block"><input className={withIcon} {...form.register("name" as never)} /><UserRound className={iconClass} /></span>
                <FieldError message={(form.formState.errors as { name?: { message?: string } }).name?.message} />
              </label>
            )}
            {mode !== "reset" && mode !== "setup" && (
              <label className={`${labelClass}`}><span className={legend}>Email</span>
                <span className="relative block"><input type="email" autoComplete="email" className={withIcon} {...emailField} onBlur={(event) => { void emailField.onBlur(event); void checkEmail(event.target.value); }} /><Mail className={iconClass} /></span>
                <FieldError message={(form.formState.errors as { email?: { message?: string } }).email?.message} />
              </label>
            )}
            {mode === "register" && (
              <label className={`${labelClass}`}><span className={legend}>Phone <span className="font-normal text-muted-foreground">(optional)</span></span>
                <span className="relative block"><input className={withIcon} placeholder="98765 43210" inputMode="tel" maxLength={16} {...form.register("phone" as never)} /><Phone className={iconClass} /></span>
                <FieldError message={(form.formState.errors as { phone?: { message?: string } }).phone?.message} />
              </label>
            )}
            {reg && <p className="self-end pb-2 text-xs text-muted-foreground">We will email you a link to confirm your address and choose your password.</p>}
            {mode !== "forgot" && mode !== "register" && (
              <label className={`${labelClass}`}><span className={legend}>{mode === "reset" ? "New password" : "Password"}</span>
                <span className="relative block">
                  <input type={show ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} className={`${withIcon} pr-11`} {...form.register("password" as never)} />
                  <Lock className={iconClass} />
                  <button type="button" aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-primary" onClick={() => setShow((value) => !value)}>
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </span>
                <FieldError message={(form.formState.errors as { password?: { message?: string } }).password?.message} />
              </label>
            )}
            {(mode === "reset" || mode === "setup") && password && strength}
            {(mode === "reset" || mode === "setup") && (
              <label className={`${labelClass}`}><span className={legend}>Confirm password</span>
                <span className="relative block"><input type={show ? "text" : "password"} className={withIcon} {...form.register("confirmPassword" as never)} /><Lock className={iconClass} /></span>
                <FieldError message={(form.formState.errors as { confirmPassword?: { message?: string } }).confirmPassword?.message} />
              </label>
            )}
            {mode === "login" && (
              <label className={`flex items-center justify-between gap-2 text-sm text-foreground`}>
                <span className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" {...form.register("remember" as never)} /> Remember me</span>
                <Link className="font-medium text-primary hover:underline" href={portal === "admin" ? "/admin/forgot-password" : "/forgot-password"}>Forgot password?</Link>
              </label>
            )}
            {mode === "register" && (
              <label className="flex items-start gap-2 text-sm sm:col-span-2">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]" {...form.register("acceptTerms" as never)} />
                <span>I accept the <Link className="font-medium text-primary underline" href="/terms">terms</Link> and <Link className="font-medium text-primary underline" href="/privacy">privacy policy</Link>.</span>
              </label>
            )}
            <div className={wide}><FieldError message={(form.formState.errors as { acceptTerms?: { message?: string } }).acceptTerms?.message} /></div>
            <button disabled={pending} className={`${wide} flex w-full items-center justify-center gap-2 rounded-lg ${admin ? "bg-emerald-700 hover:bg-emerald-800" : "bg-[#e8620c] hover:bg-[#d4570a]"} py-3 text-sm font-semibold text-white transition disabled:opacity-70`}>
              {pending && <RingSpinner className="h-4 w-4" />}
              {pending ? "Please wait…" : mode === "login" ? "Sign in" : mode === "register" ? "Email me the link" : mode === "setup" ? "Create password and continue" : mode === "forgot" ? "Send reset link" : "Update password"}
            </button>
            <div className={`${wide} flex flex-wrap items-center justify-between gap-2 text-sm`}>
              {portal === "customer" && mode === "login" && <span className="text-muted-foreground">New here? <button type="button" className="font-medium text-primary underline-offset-4 hover:underline" onClick={() => onSwitch?.("register")}>Create an account</button></span>}
              {portal === "customer" && mode === "register" && <span className="text-muted-foreground">Already registered? <button type="button" className="font-medium text-primary underline-offset-4 hover:underline" onClick={() => onSwitch?.("login")}>Sign in</button></span>}
              {(mode === "forgot" || mode === "reset" || (admin && mode !== "login")) && <Link className="font-medium text-primary hover:underline" href={portal === "admin" ? "/admin/login" : "/login"}>Back to sign in</Link>}
            </div>
          </div>
      </form>
      )}
      {welcome && <WelcomeOverlay name={welcome.name} admin={admin} />}
    </>
  );
}

export function AuthPanel(props: { mode: "login" | "register" | "forgot" | "reset" | "setup"; portal: "customer" | "admin"; next?: string; token?: string }) {
  const { mode, portal } = props;
  const admin = portal === "admin";
  const tabbed = !admin && (mode === "login" || mode === "register");
  const [tab, setTab] = useState<"login" | "register">(mode === "register" ? "register" : "login");
  const [dir, setDir] = useState(1);
  const active = tabbed ? tab : mode;

  // Google sends people back to /login?google=<reason> when sign-in did not finish
  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get("google");
    if (!reason) return;
    setTimeout(() => toast.error(GOOGLE_MESSAGES[reason] || GOOGLE_MESSAGES.failed!), 400); // the popup host mounts just after this panel
    const url = new URL(window.location.href);
    url.searchParams.delete("google");
    window.history.replaceState(null, "", url.pathname + url.search);
  }, []);

  function switchTo(next: "login" | "register") {
    if (next === tab) return;
    setDir(next === "register" ? 1 : -1);
    setTab(next);
    window.history.replaceState(null, "", `${next === "login" ? "/login" : "/register"}${window.location.search}`);
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 pb-10 pt-20 sm:py-6">
      <AuthBackdrop admin={admin} />
      <Link href="/" className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-lg bg-black/40 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-black/60 sm:left-6 sm:top-6"><ArrowLeft className="h-4 w-4" /> Back to site</Link>

      <main className={`relative z-10 w-full ${tabbed && tab === "register" ? "max-w-md sm:max-w-2xl" : "max-w-md"}`}>
        <div className="rounded-2xl bg-card px-5 pb-5 pt-5 shadow-xl sm:px-8">
          <Link href={admin ? "/admin/login" : "/"} aria-label="Town Port" className="mb-3 flex justify-center"><BrandLogo priority className="h-14" /></Link>

        {admin && <p className="mb-2 flex justify-center"><span className="rounded-md bg-emerald-700 px-2.5 py-1 text-xs font-bold text-white">Admin panel</span></p>}

        {tabbed && (
          <div role="tablist" aria-label="Sign in or register" className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            {([["login", "Sign in"], ["register", "Register"]] as const).map(([key, label]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => switchTo(key)} className={`relative rounded-md py-2 text-sm font-semibold transition-colors ${tab === key ? "text-white" : "text-muted-foreground hover:text-foreground"}`}>
                {tab === key && <motion.span layoutId="auth-tab-pill" className="absolute inset-0 rounded-md bg-[#23399a]" transition={{ duration: 0.2 }} />}
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>
        )}
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={active}
            custom={dir}
            initial={{ opacity: 0, x: dir * 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -30 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <AuthForm {...props} mode={active} onSwitch={switchTo} />
          </motion.div>
        </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
