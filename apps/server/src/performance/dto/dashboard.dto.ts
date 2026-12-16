import { z } from 'zod';
import { requiredText } from '../../shared/validation/common.schemas';
import {
  AGGREGATIONS,
  DASHBOARD_COLUMNS,
  MAX_TAG_KEY_LENGTH,
  MAX_WIDGET_HEIGHT,
  MAX_WIDGET_ROW,
  MAX_WIDGETS_PER_DASHBOARD,
  MIN_WIDGET_HEIGHT,
  MIN_WIDGET_WIDTH,
  SERIES_SOURCES,
  WIDGET_DISPLAYS,
} from '../constants/performance.constants';

const MAX_METRIC_NAME_LENGTH = 120;
const tagKey = z.string().min(1).max(MAX_TAG_KEY_LENGTH);
const cell = (min: number, max: number) => z.coerce.number().int().min(min).max(max);

export const createDashboardSchema = z.strictObject({ name: requiredText(80) });

export const createWidgetSchema = z
  .strictObject({
    title: requiredText(80),
    source: z.enum(SERIES_SOURCES),
    metricName: z.string().max(200).optional(),
    filterName: z.string().max(200).optional(),
    aggregation: z.enum(AGGREGATIONS),
    display: z.enum(WIDGET_DISPLAYS),
    groupBy: tagKey.optional(),
    tagKey: tagKey.optional(),
    tagValue: z.string().max(200).optional(),
  })
  .superRefine((widget, context) => {
    if (widget.source === 'METRIC' && !widget.metricName) {
      context.addIssue({ code: 'custom', path: ['metricName'], message: 'is required for metric widgets' });
    }
    if (widget.source === 'METRIC' && (widget.metricName?.length ?? 0) > MAX_METRIC_NAME_LENGTH) {
      context.addIssue({ code: 'custom', path: ['metricName'], message: 'is too long' });
    }
    if (widget.tagKey && !widget.tagValue) {
      context.addIssue({ code: 'custom', path: ['tagValue'], message: 'is required with a tag key' });
    }
  });

const layoutItemSchema = z.strictObject({
  id: z.guid(),
  x: cell(0, DASHBOARD_COLUMNS - MIN_WIDGET_WIDTH),
  y: cell(0, MAX_WIDGET_ROW),
  w: cell(MIN_WIDGET_WIDTH, DASHBOARD_COLUMNS),
  h: cell(MIN_WIDGET_HEIGHT, MAX_WIDGET_HEIGHT),
});

export const updateLayoutSchema = z.strictObject({
  items: z.array(layoutItemSchema).max(MAX_WIDGETS_PER_DASHBOARD),
});

export type CreateDashboardDto = z.infer<typeof createDashboardSchema>;
export type WidgetInput = z.infer<typeof createWidgetSchema>;
export type UpdateLayoutDto = z.infer<typeof updateLayoutSchema>;
export type WidgetLayoutItem = z.infer<typeof layoutItemSchema>;
