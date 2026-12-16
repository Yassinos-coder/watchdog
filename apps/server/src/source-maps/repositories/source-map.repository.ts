import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import type { Release, SourceMap } from '../../generated/prisma/client';
import type { SeenRelease, SourceMapFileView, UploadedRelease } from '../interfaces/source-map.interfaces';

const MAX_LISTED_RELEASES = 100;

@Injectable()
export class SourceMapRepository {
  constructor(private readonly prisma: PrismaService) {}

  findRelease(projectId: string, version: string): Promise<Release | null> {
    return this.prisma.release.findUnique({
      where: { projectId_version: { projectId, version } },
    });
  }

  /** Changes whenever a map is added or replaced, which tells every instance its cache is stale. */
  async latestUploadAt(releaseId: string): Promise<number> {
    const { _max } = await this.prisma.sourceMap.aggregate({ where: { releaseId }, _max: { createdAt: true } });
    return _max.createdAt?.getTime() ?? 0;
  }

  ensureRelease(projectId: string, version: string): Promise<Release> {
    return this.prisma.release.upsert({
      where: { projectId_version: { projectId, version } },
      create: { projectId, version },
      update: {},
    });
  }

  async listUploaded(projectId: string): Promise<UploadedRelease[]> {
    const releases = await this.prisma.release.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      take: MAX_LISTED_RELEASES,
      select: { id: true, version: true },
    });
    const totals = await this.prisma.sourceMap.groupBy({
      by: ['releaseId'],
      where: { releaseId: { in: releases.map((release) => release.id) } },
      _count: { _all: true },
      _sum: { size: true },
      _max: { createdAt: true },
    });
    const byRelease = new Map(totals.map((total) => [total.releaseId, total]));
    return releases.map((release) => {
      const total = byRelease.get(release.id);
      return {
        version: release.version,
        sourceMapCount: total?._count._all ?? 0,
        totalBytes: total?._sum.size ?? 0,
        uploadedAt: total?._max.createdAt ?? null,
      };
    });
  }

  /** Releases named by recent errors, whether or not maps were ever uploaded for them. */
  async listSeen(projectId: string, since: Date): Promise<SeenRelease[]> {
    const groups = await this.prisma.event.groupBy({
      by: ['release'],
      where: { projectId, release: { not: null }, timestamp: { gte: since } },
      _count: { _all: true },
      _max: { timestamp: true },
      orderBy: { _max: { timestamp: 'desc' } },
      take: MAX_LISTED_RELEASES,
    });
    return groups.map((group) => ({
      version: group.release as string,
      eventCount: group._count._all,
      lastEventAt: group._max.timestamp,
    }));
  }

  async listFiles(releaseId: string): Promise<SourceMapFileView[]> {
    const files = await this.prisma.sourceMap.findMany({
      where: { releaseId },
      orderBy: { filePath: 'asc' },
      select: { filePath: true, size: true, createdAt: true },
    });
    return files.map((file) => ({ path: file.filePath, size: file.size, uploadedAt: file.createdAt }));
  }

  async save(releaseId: string, filePath: string, content: Buffer): Promise<void> {
    const data = new Uint8Array(content);
    await this.prisma.sourceMap.upsert({
      where: { releaseId_filePath: { releaseId, filePath } },
      create: { releaseId, filePath, content: data, size: content.length },
      // The timestamp answers "did my last upload arrive?", so a replaced map counts as new.
      update: { content: data, size: content.length, createdAt: new Date() },
    });
  }

  findByPaths(releaseId: string, filePaths: string[]): Promise<SourceMap[]> {
    return this.prisma.sourceMap.findMany({ where: { releaseId, filePath: { in: filePaths } } });
  }
}
