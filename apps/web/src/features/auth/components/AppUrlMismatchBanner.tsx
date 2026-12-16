import { TriangleAlert, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { AppUrlMismatch } from '../types/auth.types';

interface AppUrlMismatchBannerProps {
  mismatch: AppUrlMismatch | null;
}

export function AppUrlMismatchBanner({ mismatch }: AppUrlMismatchBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  if (!mismatch || dismissed) {
    return null;
  }

  return (
    <Alert className="relative pr-12">
      <TriangleAlert />
      <AlertTitle>Passkeys will not work on this address</AlertTitle>
      <AlertDescription>
        <p>
          Watchdog is open on <strong>{mismatch.host}</strong> but its address is{' '}
          <strong>{mismatch.configuredUrl}</strong>.{' '}
          {mismatch.pinned ? (
            <>
              Set <span className="font-mono">APP_URL</span> to <strong>{mismatch.expectedUrl}</strong> and redeploy.
            </>
          ) : (
            <>
              An administrator can switch it to <strong>{mismatch.expectedUrl}</strong> under{' '}
              <Link to="/settings/account" className="underline underline-offset-4">
                Settings, General
              </Link>
              .
            </>
          )}
        </p>
      </AlertDescription>
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2 size-7"
        aria-label="Dismiss"
        onClick={() => setDismissed(true)}
      >
        <X className="size-4" />
      </Button>
    </Alert>
  );
}
