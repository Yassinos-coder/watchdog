import type { TraceMap } from '@jridgewell/trace-mapping';

export interface LoadedSourceMap {
  trace: TraceMap;
}

export interface UploadedFile {
  originalname: string;
  buffer: Buffer;
}

export interface UploadResult {
  release: string;
  stored: number;
}

export interface UploadedRelease {
  version: string;
  sourceMapCount: number;
  totalBytes: number;
  uploadedAt: Date | null;
}

export interface SeenRelease {
  version: string;
  eventCount: number;
  lastEventAt: Date | null;
}

export interface ReleaseStatusView extends UploadedRelease {
  status: 'uploaded' | 'missing';
  eventCount: number;
  lastEventAt: Date | null;
}

export interface UploadRejection {
  release: string | null;
  reason: string;
  at: Date;
}

export interface ReleaseOverview {
  releases: ReleaseStatusView[];
  lastRejection: UploadRejection | null;
}

export interface SourceMapFileView {
  path: string;
  size: number;
  uploadedAt: Date;
}
