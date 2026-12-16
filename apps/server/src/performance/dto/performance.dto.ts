import { z } from 'zod';
import { paginationShape } from '../../shared/validation/common.schemas';
import { AGGREGATIONS, MAX_TAG_KEY_LENGTH, RANGE_KEYS, SERIES_SOURCES } from '../constants/performance.constants';

const name = z.string().max(200).optional();
const source = z.enum(SERIES_SOURCES).optional();
const tagKey = z.string().max(MAX_TAG_KEY_LENGTH).optional();

export const rangeQuerySchema = z.strictObject({
  range: z.enum(RANGE_KEYS).optional(),
  environment: z.string().max(100).optional(),
});

export const seriesQuerySchema = rangeQuerySchema
  .extend({
    source,
    name,
    aggregation: z.enum(AGGREGATIONS).optional(),
    groupBy: tagKey,
    tagKey,
    tagValue: z.string().max(200).optional(),
  })
  .superRefine((query, context) => {
    if (query.tagKey !== undefined && query.tagValue === undefined) {
      context.addIssue({ code: 'custom', path: ['tagValue'], message: 'is required with a tag key' });
    }
  });

export const tagKeysQuerySchema = z.strictObject({ source, name });

export const transactionListQuerySchema = z.strictObject({ name, ...paginationShape });

export type RangeQueryDto = z.infer<typeof rangeQuerySchema>;
export type SeriesQueryDto = z.infer<typeof seriesQuerySchema>;
export type TagKeysQueryDto = z.infer<typeof tagKeysQuerySchema>;
export type TransactionListQueryDto = z.infer<typeof transactionListQuerySchema>;
