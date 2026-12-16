import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useCanManage } from '@/features/alerts/hooks/useCanManage';
import { useReportAddress } from './useSettingsMutations';
import { useInstance } from './useSettingsQueries';

/**
 * Tells the server which address the dashboard is open on, so links and DSNs follow a custom domain
 * without an APP_URL change. The server ignores local and provider addresses that would undo one.
 */
export function useAddressSync(): void {
  const canManage = useCanManage();
  const { data: instance } = useInstance(canManage);
  const { mutate } = useReportAddress();
  const reported = useRef(false);

  useEffect(() => {
    if (!instance || reported.current) return;
    reported.current = true;
    const { appUrl, appUrlSource } = instance;
    if (appUrlSource === 'pinned' || appUrl === window.location.origin) return;
    mutate(false, {
      onSuccess: (next) => {
        if (next.appUrl !== appUrl) toast.info(`Watchdog now uses ${next.appUrl} for links and project keys`);
      },
    });
  }, [instance, mutate]);
}
