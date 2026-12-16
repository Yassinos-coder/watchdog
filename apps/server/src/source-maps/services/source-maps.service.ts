import {
  BadRequestException,
  HttpException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ProjectRepository } from '../../projects/repositories/project.repository';
import { TokenUtils } from '../../shared/utils/token.utils';
import {
  ReleaseOverview,
  SourceMapFileView,
  UploadedFile,
  UploadRejection,
  UploadResult,
} from '../interfaces/source-map.interfaces';
import { ReleaseStatusMapper } from '../mappers/release-status.mapper';
import { SourceMapRepository } from '../repositories/source-map.repository';
import { SourceMapPathUtils } from '../utils/source-map-path.utils';
import { SourceMapValidator } from '../validators/source-map.validator';

const SEEN_RELEASE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_REASON_LENGTH = 300;
const MAX_RELEASE_LENGTH = 200;

@Injectable()
export class SourceMapsService {
  private readonly logger = new Logger(SourceMapsService.name);

  constructor(
    private readonly sourceMapRepository: SourceMapRepository,
    private readonly projectRepository: ProjectRepository,
  ) {}

  async overview(projectId: string): Promise<ReleaseOverview> {
    const since = new Date(Date.now() - SEEN_RELEASE_WINDOW_MS);
    const [uploaded, seen, lastRejection] = await Promise.all([
      this.sourceMapRepository.listUploaded(projectId),
      this.sourceMapRepository.listSeen(projectId, since),
      this.lastRejection(projectId),
    ]);
    return { releases: ReleaseStatusMapper.merge(uploaded, seen), lastRejection };
  }

  async listFiles(projectId: string, version: string): Promise<SourceMapFileView[]> {
    const release = await this.sourceMapRepository.findRelease(projectId, version);
    if (!release) {
      throw new NotFoundException('No source maps were uploaded for this release');
    }
    return this.sourceMapRepository.listFiles(release.id);
  }

  async upload(
    projectId: string,
    version: string,
    bearerToken: string | undefined,
    files: UploadedFile[],
  ): Promise<UploadResult> {
    const storedHash = await this.projectRepository.findUploadTokenHash(projectId);
    try {
      this.assertUploadToken(storedHash, bearerToken);
    } catch (error) {
      // Anyone who knows the project id can get here, so none of their input reaches the dashboard.
      // A project without a token hash does not exist, so there is nowhere to show the failure.
      if (storedHash) {
        await this.reject(projectId, null, error);
      }
      throw error;
    }
    try {
      const stored = await this.store(projectId, version, files);
      await this.projectRepository.setUploadError(projectId, version, null);
      this.logger.log({
        message: `Received ${stored} source map(s) for release ${version}`,
        event: 'sourcemaps.upload.accepted',
        projectId,
        release: version,
        files: stored,
        bytes: files.reduce((total, file) => total + file.buffer.length, 0),
      });
      return { release: version, stored };
    } catch (error) {
      await this.reject(projectId, version, error);
      throw error;
    }
  }

  private async store(projectId: string, version: string, files: UploadedFile[]): Promise<number> {
    SourceMapValidator.assertVersion(version);
    if (files.length === 0) {
      throw new BadRequestException('No source map files were uploaded');
    }
    // Checked up front so a bad file cannot leave a release half uploaded.
    for (const file of files) {
      SourceMapValidator.assertSourceMap(file.originalname, file.buffer);
    }
    const release = await this.sourceMapRepository.ensureRelease(projectId, version);
    for (const file of files) {
      await this.sourceMapRepository.save(
        release.id,
        SourceMapPathUtils.normalizeUploadPath(file.originalname),
        file.buffer,
      );
    }
    return files.length;
  }

  private assertUploadToken(storedHash: string | null, token: string | undefined): void {
    if (!token || !storedHash || !TokenUtils.safeEqual(TokenUtils.sha256(token), storedHash)) {
      throw new UnauthorizedException('Invalid upload token');
    }
  }

  private async reject(projectId: string, version: string | null, error: unknown): Promise<void> {
    const reason = error instanceof HttpException ? error.message : 'The server could not store the upload';
    const release = version?.slice(0, MAX_RELEASE_LENGTH).replace(/[^\w.\-+@/]/g, '?') ?? null;
    this.logger.warn({
      message: release ? `Source map upload for release ${release} refused: ${reason}` : `Source map upload refused: ${reason}`,
      event: 'sourcemaps.upload.rejected',
      projectId,
      release,
      reason,
    });
    await this.projectRepository.setUploadError(projectId, release, reason.slice(0, MAX_REASON_LENGTH));
  }

  private async lastRejection(projectId: string): Promise<UploadRejection | null> {
    const project = await this.projectRepository.findUploadError(projectId);
    if (!project?.lastUploadError || !project.lastUploadErrorAt) {
      return null;
    }
    return {
      release: project.lastUploadErrorRelease,
      reason: project.lastUploadError,
      at: project.lastUploadErrorAt,
    };
  }
}
