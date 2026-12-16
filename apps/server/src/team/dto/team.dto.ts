import { z } from 'zod';
import { emailSchema, requiredText } from '../../shared/validation/common.schemas';
import { INVITABLE_ROLES } from '../constants/team.constants';

const role = z.enum(INVITABLE_ROLES);

export const createInviteSchema = z.strictObject({ email: emailSchema, role });

export const acceptInviteSchema = z.strictObject({
  token: z.string().min(1).max(200),
  name: requiredText(100),
  password: z.string(),
});

export const updateMemberRoleSchema = z.strictObject({ role });

export type CreateInviteDto = z.infer<typeof createInviteSchema>;
export type AcceptInviteDto = z.infer<typeof acceptInviteSchema>;
export type UpdateMemberRoleDto = z.infer<typeof updateMemberRoleSchema>;
