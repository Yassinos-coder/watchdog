import { Skeleton } from '@/components/ui/skeleton';
import { Format } from '@/lib/format';
import type { SourceMapFile } from '../types/project.types';

interface ReleaseFileListProps {
  files: SourceMapFile[] | undefined;
  error: string | null;
}

export function ReleaseFileList({ files, error }: ReleaseFileListProps) {
  if (error) {
    return <p className="border-t px-4 py-3 text-sm text-destructive">{error}</p>;
  }
  if (!files) {
    return (
      <div className="border-t px-4 py-3">
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }
  return (
    <ul className="max-h-64 overflow-y-auto border-t bg-muted/30 py-1">
      {files.map((file) => (
        <li key={file.path} className="flex items-baseline justify-between gap-3 px-4 py-1.5 text-xs">
          <span className="min-w-0 break-all font-mono">{file.path}</span>
          <span className="tabular shrink-0 text-muted-foreground">{Format.bytes(file.size)}</span>
        </li>
      ))}
    </ul>
  );
}
