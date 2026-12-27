import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(60, "Name must be at most 60 characters")
  .regex(/^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$/, "Use letters, spaces, and . ' - only");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(120, "Email is too long")
  .email("Enter a valid email");

/** Indian mobile numbers: 10 digits starting with 6, 7, 8 or 9, with an optional +91, 91 or 0 in front. Returns +91XXXXXXXXXX or null. */
export function normalizeIndianMobile(value: string): string | null {
  let digits = value.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.startsWith("91") && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  return /^[6-9][0-9]{9}$/.test(digits) ? `+91${digits}` : null;
}

export const phoneSchema = z
  .string()
  .trim()
  .refine((value) => value === "" || normalizeIndianMobile(value) !== null, "Enter a 10-digit mobile number starting with 6, 7, 8 or 9")
  .transform((value) => (value === "" ? "" : (normalizeIndianMobile(value) as string)));

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(64, "Use at most 64 characters")
  .regex(/[A-Z]/, "Include an uppercase letter")
  .regex(/[a-z]/, "Include a lowercase letter")
  .regex(/[0-9]/, "Include a number")
  .regex(/[^A-Za-z0-9]/, "Include a special character");

export function passwordAvoidsEmail(password: string, email: string) {
  const local = email.split("@")[0]?.toLowerCase() || "";
  if (local.length < 3) return true;
  return !password.toLowerCase().includes(local);
}

/** Step 1 of sign-up: who they are. The password is chosen later, after they confirm the email link. */
export const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  acceptTerms: z.boolean().refine((value) => value, "Accept the terms to continue"),
  website: z.string().optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password").max(64),
  remember: z.boolean().optional(),
  website: z.string().optional(),
});

export const forgotSchema = z.object({
  email: emailSchema,
  website: z.string().optional(),
});

export const resetSchema = z
  .object({
    token: z.string().min(20),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const changeEmailSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

export const profileSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Enter your password"),
});

export const verifySchema = z.object({ token: z.string().min(20, "Invalid token") });

export function zodFieldErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export function passwordScore(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(4, score);
}
