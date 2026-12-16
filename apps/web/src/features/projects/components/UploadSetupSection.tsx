import { KeyRound, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { CodeSnippet } from '@/components/CodeSnippet';
import { Button } from '@/components/ui/button';
import { useRotateUploadToken } from '../hooks/useProjectMutations';
import { SnippetBuilder } from '../utils/snippets';

interface UploadSetupSectionProps {
  projectId: string;
}

export function UploadSetupSection({ projectId }: UploadSetupSectionProps) {
  const rotate = useRotateUploadToken(projectId);
  const [token, setToken] = useState<string | null>(null);
  const command = SnippetBuilder.build('', projectId, window.location.origin).sourceMaps;

  return (
    <section aria-labelledby="upload-heading" className="grid grid-cols-1 gap-4">
      <div>
        <h2 id="upload-heading" className="text-lg font-semibold">
          Upload from your build
        </h2>
        <p className="text-sm text-muted-foreground">
          Run this after each build, with the same release name your app reports. Maps apply to errors received after
          the upload.
        </p>
      </div>

      <CodeSnippet code={command} />

      <div className="grid gap-3 rounded-xl border p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-medium">Upload token</p>
            <p className="text-sm text-muted-foreground">Generating a new one revokes the old one.</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={rotate.isPending}
            onClick={() => {
              if (!window.confirm('Generate a new upload token? Builds using the old one will fail.')) return;
              rotate.mutate(undefined, {
                onSuccess: (result) => setToken(result.uploadToken),
                onError: (error) => toast.error(error.message),
              });
            }}
          >
            {rotate.isPending ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
            Generate new token
          </Button>
        </div>
        {token && (
          <div className="grid grid-cols-1 gap-1.5">
            <p className="text-sm text-muted-foreground">Copy it now. It will not be shown again.</p>
            <CodeSnippet code={token} />
          </div>
        )}
      </div>
    </section>
  );
}
