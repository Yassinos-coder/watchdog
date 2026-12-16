import { z } from 'zod';
import { emailSchema } from '../../shared/validation/common.schemas';

const SMTP_ONLY_FIELDS = ['host', 'port', 'secure'] as const;

/** Resend needs no server details, only the API key (sent as `password`) and the sender. */
export const saveSmtpSchema = z
  .strictObject({
    provider: z.enum(['smtp', 'resend']).optional(),
    host: z.string().max(255).optional(),
    port: z.number().int().min(1).max(65535).optional(),
    secure: z.boolean().optional(),
    user: z.string().max(255).optional(),
    password: z.string().max(512).optional(),
    from: z.string().min(1).max(255),
  })
  .superRefine((dto, context) => {
    if (dto.provider === 'resend') {
      return;
    }
    for (const field of SMTP_ONLY_FIELDS) {
      if (dto[field] === undefined || dto[field] === '') {
        context.addIssue({ code: 'custom', path: [field], message: 'is required for SMTP' });
      }
    }
  });

export const sendTestEmailSchema = z.strictObject({ to: emailSchema });

export type SaveSmtpDto = z.infer<typeof saveSmtpSchema>;
export type SendTestEmailDto = z.infer<typeof sendTestEmailSchema>;
