import type { ReleaseStatusView, SeenRelease, UploadedRelease } from '../interfaces/source-map.interfaces';

export class ReleaseStatusMapper {
  static merge(uploaded: UploadedRelease[], seen: SeenRelease[]): ReleaseStatusView[] {
    const releases = new Map<string, ReleaseStatusView>();
    for (const release of uploaded) {
      releases.set(release.version, {
        ...release,
        status: release.sourceMapCount > 0 ? 'uploaded' : 'missing',
        eventCount: 0,
        lastEventAt: null,
      });
    }
    for (const { version, eventCount, lastEventAt } of seen) {
      const known = releases.get(version);
      releases.set(version, {
        ...(known ?? { version, status: 'missing', sourceMapCount: 0, totalBytes: 0, uploadedAt: null }),
        eventCount,
        lastEventAt,
      });
    }
    return [...releases.values()].sort((a, b) => ReleaseStatusMapper.activity(b) - ReleaseStatusMapper.activity(a));
  }

  private static activity(release: ReleaseStatusView): number {
    return Math.max(release.uploadedAt?.getTime() ?? 0, release.lastEventAt?.getTime() ?? 0);
  }
}
