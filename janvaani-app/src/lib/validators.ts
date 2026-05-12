import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email or phone is required")
    .refine(
      (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^[6-9]\d{9}$/.test(v),
      "Enter a valid email or 10-digit mobile number"
    ),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

export const registerStep1Schema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(100),
  email: z.string().email("Enter a valid email address"),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
});

export const registerStep2Schema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number")
      .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const registerStep3Schema = z.object({
  role: z.enum(["citizen", "officer", "admin"], {
    required_error: "Please select a role",
  }),
});

export const registerStep4Schema = z.object({
  preferredLanguage: z.string().min(1, "Select a preferred language"),
  ward: z.string().min(1, "Enter your ward or area"),
  state: z.string().min(1, "Select your state"),
});

export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, "OTP must be exactly 6 digits")
    .regex(/^\d+$/, "OTP must contain only digits"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterStep1 = z.infer<typeof registerStep1Schema>;
export type RegisterStep2 = z.infer<typeof registerStep2Schema>;
export type RegisterStep3 = z.infer<typeof registerStep3Schema>;
export type RegisterStep4 = z.infer<typeof registerStep4Schema>;
export type OTPInput     = z.infer<typeof otpSchema>;
