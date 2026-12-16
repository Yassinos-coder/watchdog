import { describe, expect, it } from 'vitest';
import type { Issue, IssueEvent } from '@/features/issues/types/issue.types';
import { IssueMarkdown } from '@/features/issues/utils/issueMarkdown';

const issue: Issue = {
  id: 'i', projectId: 'p', title: 'Checkout failed', culprit: 'pay', level: 'error',
  status: 'UNRESOLVED', platform: 'web', firstSeen: '2026-01-01', lastSeen: '2026-01-02',
  eventCount: 2, firstRelease: null, lastRelease: '2.0', regressedAt: null,
};

function event(id: string): IssueEvent {
  return {
    id, issueId: 'i', eventId: id, timestamp: issue.lastSeen, level: 'error',
    message: 'Failure ' + id, release: '2.0', environment: 'production', platform: 'web',
    payload: {
      exception: { type: 'Error', value: 'oops', handled: false,
        frames: [{ filename: 'cart.ts', lineno: 42, contextLine: 'pay()' }] },
      breadcrumbs: [{ timestamp: issue.firstSeen, message: 'login', data: { password: 'private' } }],
      user: { id: 'customer' }, request: { url: '/pay?api_key=private&order=42', headers: { Authorization: 'private' } },
      extra: { log: '~~~', access_token: 'private' },
    },
  };
}

describe('IssueMarkdown', () => {
  it('exports every page and identifies the selected event without exposing credentials', async () => {
    const report = await IssueMarkdown.build(issue, 'b', async (page) => ({
      page, pageSize: 1, total: 2, items: [event(page === 1 ? 'a' : 'b')],
    }));
    for (const text of ['Watchdog', 'Checkout failed', 'Failure a', 'Failure b', 'Event 2 (selected)',
      'Stack trace', 'cart.ts:42', 'pay()', 'Breadcrumbs', 'login', 'customer', 'order=42', 'production', '~~~']) {
      expect(report).toContain(text);
    }
    expect(report).not.toContain('private');
  });

  it('rejects incomplete results when pages shift', async () => {
    await expect(IssueMarkdown.build(issue, null, async (page) => ({
      page, pageSize: 1, total: 2, items: [event('a')],
    }))).rejects.toThrow();
  });

  it('distinguishes retained events from the lifetime count', async () => {
    expect(await IssueMarkdown.build(issue, null, async () => ({
      page: 1, pageSize: 25, total: 0, items: [],
    }))).toContain('0 retained events');
  });
});
