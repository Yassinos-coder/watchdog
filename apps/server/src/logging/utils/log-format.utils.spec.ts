import { describe, expect, it } from 'vitest';
import { LogFormatUtils } from './log-format.utils';

describe('LogFormatUtils.isStartupNoise', () => {
  it('drops the framework wiring lines at info level', () => {
    expect(LogFormatUtils.isStartupNoise({ level: 'info', context: 'RouterExplorer' })).toBe(true);
    expect(LogFormatUtils.isStartupNoise({ level: 'info', context: 'InstanceLoader' })).toBe(true);
  });

  it('keeps warnings from those contexts and everything else', () => {
    expect(LogFormatUtils.isStartupNoise({ level: 'warn', context: 'RouterExplorer' })).toBe(false);
    expect(LogFormatUtils.isStartupNoise({ level: 'info', context: 'MailService' })).toBe(false);
  });
});

describe('LogFormatUtils.flattenStack', () => {
  it('turns a stack array into one field', () => {
    expect(LogFormatUtils.flattenStack({ level: 'error', stack: ['Error: x\n    at a'] }).stack).toBe('Error: x\n    at a');
  });

  it('removes an empty stack', () => {
    expect(LogFormatUtils.flattenStack({ level: 'error', stack: [null] })).not.toHaveProperty('stack');
  });
});
