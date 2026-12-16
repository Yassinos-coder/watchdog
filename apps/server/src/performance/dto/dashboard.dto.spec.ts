import { describe, expect, it } from 'vitest';
import { createWidgetSchema } from './dashboard.dto';

const widget = { title: 'Latency', source: 'TRANSACTIONS', aggregation: 'P95', display: 'LINE' };

describe('createWidgetSchema', () => {
  it('requires a metric name only for metric widgets', () => {
    expect(createWidgetSchema.safeParse(widget).success).toBe(true);
    expect(createWidgetSchema.safeParse({ ...widget, source: 'METRIC', aggregation: 'AVG' }).success).toBe(false);
  });

  it('requires a tag value once a tag key is chosen', () => {
    expect(createWidgetSchema.safeParse({ ...widget, tagKey: 'region' }).success).toBe(false);
    expect(createWidgetSchema.safeParse({ ...widget, tagKey: 'region', tagValue: 'eu' }).success).toBe(true);
  });
});
