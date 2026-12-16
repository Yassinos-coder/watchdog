import { FileCode2, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { DocsLink } from '@/components/DocsLink';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useCanManage } from '@/features/alerts/hooks/useCanManage';
import { Format } from '@/lib/format';
import { ReleaseFileList } from '../components/ReleaseFileList';
import { ReleaseRow } from '../components/ReleaseRow';
import { UploadSetupSection } from '../components/UploadSetupSection';
import { useReleaseFiles, useReleases } from '../hooks/useProjectQueries';

export function SourceMapsPage() {
  const { projectId = '' } = useParams();
  const { data, isLoading, error, refetch } = useReleases(projectId);
  const canManage = useCanManage();
  const [openVersion, setOpenVersion] = useState('');
  const files = useReleaseFiles(projectId, openVersion, openVersion !== '');

  return (
    <>
      <PageHeader
        title="Source maps"
        description="Which builds sent their maps, so stack traces can show your original code. This list refreshes on its own."
        actions={<DocsLink path="source-maps">Guide</DocsLink>}
      />

      <div className="grid max-w-3xl grid-cols-1 gap-8 [&>*]:min-w-0">
        {data?.lastRejection && (
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertTitle>The last upload was refused {Format.relativeTime(data.lastRejection.at)}</AlertTitle>
            <AlertDescription className="break-words">
              {data.lastRejection.release ? `Release ${data.lastRejection.release}: ` : ''}
              {data.lastRejection.reason}
            </AlertDescription>
          </Alert>
        )}

        <section aria-labelledby="releases-heading" className="grid grid-cols-1 gap-3">
          <h2 id="releases-heading" className="text-lg font-semibold">
            Releases
          </h2>
          {isLoading && <Skeleton className="h-32 w-full" />}
          {error && !data && <ErrorState message={error.message} onRetry={() => void refetch()} />}
          {data && data.releases.length === 0 && (
            <EmptyState
              icon={FileCode2}
              title="Nothing received yet"
              description="Upload maps after your next build. Each release appears here within seconds."
            />
          )}
          {data && data.releases.length > 0 && (
            <ul className="divide-y overflow-hidden rounded-xl border bg-card">
              {data.releases.map((release) => (
                <ReleaseRow
                  key={release.version}
                  release={release}
                  open={openVersion === release.version}
                  onToggle={() => setOpenVersion((current) => (current === release.version ? '' : release.version))}
                >
                  <ReleaseFileList files={files.data} error={files.error?.message ?? null} />
                </ReleaseRow>
              ))}
            </ul>
          )}
        </section>

        {canManage && <UploadSetupSection projectId={projectId} />}
      </div>
    </>
  );
}
