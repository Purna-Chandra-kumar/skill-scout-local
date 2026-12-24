import { z } from "zod";

export const PASSWORD_RULES = [
  { id: "len", label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { id: "lower", label: "One lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { id: "num", label: "One number", test: (v: string) => /[0-9]/.test(v) },
  { id: "special", label: "One special character", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const;

export const strongPassword = z
  .string()
  .max(72, "Password is too long")
  .refine((v) => PASSWORD_RULES.every((r) => r.test(v)), {
    message:
      "Password must contain: at least 8 characters, one uppercase letter, one lowercase letter, one number, one special character",
  });
