import { z } from 'zod';
import { requiredText, uniqueSelection } from '../../shared/validation/common.schemas';
import { WEBHOOK_EVENT_IDS } from '../constants/webhook.constants';

export const createWebhookSchema = z.strictObject({
  name: requiredText(80),
  url: z.string().min(1).max(500),
  events: uniqueSelection(WEBHOOK_EVENT_IDS).min(1),
});

export const updateWebhookSchema = createWebhookSchema.partial().extend({ enabled: z.boolean().optional() });

export type CreateWebhookDto = z.infer<typeof createWebhookSchema>;
export type UpdateWebhookDto = z.infer<typeof updateWebhookSchema>;
