import { ChevronDown, CircleCheck, CircleDashed } from 'lucide-react';
import type { ReactNode } from 'react';
import { Format } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Release } from '../types/project.types';

interface ReleaseRowProps {
  release: Release;
  open: boolean;
  onToggle: () => void;
  /** The file list, rendered only while the row is open. */
  children: ReactNode;
}

export function ReleaseRow({ release, open, onToggle, children }: ReleaseRowProps) {
  const uploaded = release.status === 'uploaded';
  const Icon = uploaded ? CircleCheck : CircleDashed;
  const maps = uploaded
    ? `${Format.count(release.sourceMapCount, 'map')} · ${Format.bytes(release.totalBytes)}${
        release.uploadedAt ? ` · received ${Format.relativeTime(release.uploadedAt)}` : ''
      }`
    : 'No source maps received';

  return (
    <li>
      <button
        type="button"
        disabled={!uploaded}
        aria-expanded={uploaded ? open : undefined}
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-4 py-3 text-left enabled:hover:bg-accent disabled:cursor-default"
      >
        <Icon className={cn('size-4 shrink-0', uploaded ? 'text-moss' : 'text-signal')} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block break-all font-mono text-xs font-medium">{release.version}</span>
          <span className="tabular block text-xs text-muted-foreground">{maps}</span>
          {release.eventCount > 0 && (
            <span className="tabular block text-xs text-muted-foreground">
              {Format.count(release.eventCount, 'error')} in the last 30 days
              {release.lastEventAt ? `, latest ${Format.relativeTime(release.lastEventAt)}` : ''}
            </span>
          )}
        </span>
        {uploaded && (
          <ChevronDown
            className={cn('size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')}
            aria-hidden="true"
          />
        )}
      </button>
      {open && uploaded && children}
    </li>
  );
}
