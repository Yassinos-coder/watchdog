import { z } from 'zod';
import { emailSchema, requiredText } from '../../shared/validation/common.schemas';

export const updateProfileSchema = z.strictObject({ name: requiredText(100) });

export const changeEmailSchema = z.strictObject({
  email: emailSchema,
  currentPassword: z.string().min(1),
});

export const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(1),
});

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
export type ChangeEmailDto = z.infer<typeof changeEmailSchema>;
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;
