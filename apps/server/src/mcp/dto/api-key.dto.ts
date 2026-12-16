import { z } from 'zod';
import { requiredText, uniqueSelection } from '../../shared/validation/common.schemas';
import { MCP_PERMISSION_IDS } from '../constants/mcp.constants';

export const createApiKeySchema = z.strictObject({
  name: requiredText(80),
  permissions: uniqueSelection(MCP_PERMISSION_IDS),
});

export const updateApiKeySchema = createApiKeySchema.partial();

export type CreateApiKeyDto = z.infer<typeof createApiKeySchema>;
export type UpdateApiKeyDto = z.infer<typeof updateApiKeySchema>;
