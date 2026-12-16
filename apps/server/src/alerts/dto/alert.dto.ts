import { z } from 'zod';
import { requiredText } from '../../shared/validation/common.schemas';
import { ALERT_TRIGGERS, METRIC_AGGREGATIONS } from '../constants/alert.constants';

const minutes = z.coerce.number().int().min(1).max(1440);
const channelConfig = z.record(z.string(), z.unknown());

export const createChannelSchema = z.strictObject({
  type: z.enum(['SLACK', 'DISCORD', 'TELEGRAM', 'EMAIL']),
  name: requiredText(80),
  config: channelConfig,
});

export const updateChannelSchema = z.strictObject({
  name: requiredText(80).optional(),
  enabled: z.boolean().optional(),
  config: channelConfig.optional(),
});

export const createRuleSchema = z.strictObject({
  name: requiredText(80),
  trigger: z.enum(ALERT_TRIGGERS),
  spikeThreshold: z.coerce.number().int().min(2).max(100_000).optional(),
  spikeWindowMins: minutes.optional(),
  metricSource: z.enum(['METRIC', 'TRANSACTIONS']).optional(),
  metricName: z.string().max(200).optional(),
  metricAggregation: z.enum(METRIC_AGGREGATIONS).optional(),
  metricComparator: z.enum(['ABOVE', 'BELOW']).optional(),
  metricThreshold: z.coerce.number().optional(),
  metricWindowMins: minutes.optional(),
  metricTagKey: z.string().max(100).optional(),
  metricTagValue: z.string().max(200).optional(),
  minLevel: z.enum(['debug', 'info', 'warning', 'error', 'fatal']).optional(),
  environment: z.string().max(100).optional(),
  cooldownMins: z.coerce.number().int().min(0).max(1440).optional(),
  enabled: z.boolean().optional(),
  channelIds: z.array(z.guid()).min(1).max(10),
});

export const updateRuleSchema = createRuleSchema.partial();

export type CreateChannelDto = z.infer<typeof createChannelSchema>;
export type UpdateChannelDto = z.infer<typeof updateChannelSchema>;
export type CreateRuleDto = z.infer<typeof createRuleSchema>;
export type UpdateRuleDto = z.infer<typeof updateRuleSchema>;
