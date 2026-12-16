import { z } from 'zod';
import { requiredText } from '../../shared/validation/common.schemas';

export const createProjectSchema = z.strictObject({
  name: requiredText(80),
  platform: z.string().max(40).optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

/** `prefault` accepts a request sent without any body. */
export const createKeySchema = z.strictObject({ label: z.string().max(60).optional() }).prefault({});

export const updateKeySchema = z.strictObject({ active: z.boolean() });

export type CreateProjectDto = z.infer<typeof createProjectSchema>;
export type UpdateProjectDto = z.infer<typeof updateProjectSchema>;
export type CreateKeyDto = z.infer<typeof createKeySchema>;
export type UpdateKeyDto = z.infer<typeof updateKeySchema>;
