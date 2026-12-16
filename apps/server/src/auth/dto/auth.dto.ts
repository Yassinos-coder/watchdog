import { z } from 'zod';
import { emailSchema, requiredText } from '../../shared/validation/common.schemas';

const code = z.string().min(1).max(32);

export const setupSchema = z.strictObject({
  setupToken: z.string().min(1),
  email: emailSchema,
  name: requiredText(100),
  password: z.string(),
});

export const loginSchema = z.strictObject({
  email: emailSchema,
  password: z.string().min(1),
});

export const verifyMfaSchema = z.strictObject({
  method: z.enum(['totp', 'recovery', 'email']),
  code,
});

export const confirmCodeSchema = z.strictObject({ code });

export const passkeyResponseSchema = z.strictObject({
  response: z.record(z.string(), z.unknown()),
  name: z.string().max(60).optional(),
});

export type SetupDto = z.infer<typeof setupSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
export type VerifyMfaDto = z.infer<typeof verifyMfaSchema>;
export type ConfirmCodeDto = z.infer<typeof confirmCodeSchema>;
export type PasskeyResponseDto = z.infer<typeof passkeyResponseSchema>;
