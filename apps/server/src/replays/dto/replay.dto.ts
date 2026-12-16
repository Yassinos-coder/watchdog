import { z } from 'zod';
import { paginationShape } from '../../shared/validation/common.schemas';

export const replayListQuerySchema = z.strictObject(paginationShape);

export type ReplayListQueryDto = z.infer<typeof replayListQuerySchema>;
