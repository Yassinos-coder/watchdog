import { describe, expect, it } from 'vitest';
import { ReleaseStatusMapper } from './release-status.mapper';

const at = (day: number) => new Date(Date.UTC(2026, 0, day));

describe('ReleaseStatusMapper.merge', () => {
  it('marks a release with maps as uploaded and adds its error counts', () => {
    const [release] = ReleaseStatusMapper.merge(
      [{ version: '1.0.0', sourceMapCount: 2, totalBytes: 10, uploadedAt: at(1) }],
      [{ version: '1.0.0', eventCount: 4, lastEventAt: at(3) }],
    );
    expect(release).toMatchObject({ status: 'uploaded', sourceMapCount: 2, eventCount: 4, lastEventAt: at(3) });
  });

  it('lists a release that sent errors but never sent maps as missing', () => {
    const [release] = ReleaseStatusMapper.merge([], [{ version: '2.0.0', eventCount: 1, lastEventAt: at(2) }]);
    expect(release).toEqual({
      version: '2.0.0',
      status: 'missing',
      sourceMapCount: 0,
      totalBytes: 0,
      uploadedAt: null,
      eventCount: 1,
      lastEventAt: at(2),
    });
  });

  it('puts the most recently active release first', () => {
    const merged = ReleaseStatusMapper.merge(
      [
        { version: 'old', sourceMapCount: 1, totalBytes: 1, uploadedAt: at(1) },
        { version: 'new', sourceMapCount: 1, totalBytes: 1, uploadedAt: at(5) },
      ],
      [{ version: 'seen', eventCount: 1, lastEventAt: at(3) }],
    );
    expect(merged.map((release) => release.version)).toEqual(['new', 'seen', 'old']);
  });
});
