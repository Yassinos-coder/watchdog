import { Button } from '@/components/ui/button';
import type { InstanceInfo } from '../types/settings.types';

interface AddressFieldProps {
  instance: InstanceInfo;
  browserOrigin: string;
  canManage: boolean;
  pending: boolean;
  onUseCurrent: () => void;
}

const SOURCE_NOTES: Record<InstanceInfo['appUrlSource'], string> = {
  pinned: 'Set by APP_URL.',
  detected: 'Follows the domain an administrator opens the dashboard on.',
  default: 'Taken from your hosting provider. Opening the dashboard on your own domain replaces it.',
};

export function AddressField({ instance, browserOrigin, canManage, pending, onUseCurrent }: AddressFieldProps) {
  const differs = instance.appUrl !== browserOrigin;
  const switchable = canManage && differs && instance.appUrlSource !== 'pinned';

  return (
    <div className="grid gap-1.5">
      <span className="break-all font-mono">{instance.appUrl}</span>
      <span className="text-xs font-normal text-muted-foreground">
        {SOURCE_NOTES[instance.appUrlSource]} Used in DSNs, invite links, alerts and passkeys.
      </span>
      {switchable && (
        <Button variant="outline" size="sm" className="justify-self-start" disabled={pending} onClick={onUseCurrent}>
          Use {new URL(browserOrigin).host} instead
        </Button>
      )}
    </div>
  );
}
