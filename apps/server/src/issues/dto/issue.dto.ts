import { z } from 'zod';
import { paginationShape } from '../../shared/validation/common.schemas';

const status = z.enum(['UNRESOLVED', 'RESOLVED', 'IGNORED']);

export const issueListQuerySchema = z.strictObject({
  status: status.optional(),
  q: z.string().max(200).optional(),
  sort: z.enum(['lastSeen', 'firstSeen', 'events']).optional(),
  ...paginationShape,
});

export const pageQuerySchema = z.strictObject(paginationShape);

export const statsQuerySchema = z.strictObject({ range: z.enum(['24h', '7d', '30d']).optional() });

export const updateIssueSchema = z.strictObject({ status });

export type IssueListQueryDto = z.infer<typeof issueListQuerySchema>;
export type PageQueryDto = z.infer<typeof pageQuerySchema>;
export type StatsQueryDto = z.infer<typeof statsQuerySchema>;
export type UpdateIssueDto = z.infer<typeof updateIssueSchema>;
