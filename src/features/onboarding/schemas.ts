import { z } from "zod";

const trimmedEmail = z.string().trim().pipe(z.email());
const sixDigitCode = z
  .string()
  .trim()
  .regex(/^\d{6}$/);

export const requestCodeSchema = z.object({
  email: trimmedEmail,
  mode: z.enum(["login", "signup"]),
});

export const verifyCodeSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("login"),
    email: trimmedEmail,
    code: sixDigitCode,
  }),
  z.object({
    mode: z.literal("signup"),
    email: trimmedEmail,
    code: sixDigitCode,
    consentAccepted: z.literal(true),
  }),
]);

export type VerifyCodeInput = z.infer<typeof verifyCodeSchema>;
