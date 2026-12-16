import { TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DocsLink } from '@/components/DocsLink';
import { FieldRow } from '@/components/FieldRow';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useClearSmtp, useSaveSmtp, useSendTestEmail } from '../hooks/useAlertMutations';
import { useSmtpSettings } from '../hooks/useAlertQueries';
import { useCanManage } from '../hooks/useCanManage';
import type { EmailProvider } from '../types/alert.types';

const DEFAULT_PORT = 587;

export function SmtpForm() {
  const { data: smtp, isLoading, error } = useSmtpSettings();
  const canManage = useCanManage();
  const save = useSaveSmtp();
  const clear = useClearSmtp();
  const sendTest = useSendTestEmail();
  const [provider, setProvider] = useState<EmailProvider>('smtp');
  const [host, setHost] = useState('');
  const [port, setPort] = useState(String(DEFAULT_PORT));
  const [secure, setSecure] = useState(false);
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [from, setFrom] = useState('');
  const [testAddress, setTestAddress] = useState('');

  useEffect(() => {
    if (!smtp) return;
    setProvider(smtp.provider);
    setHost(smtp.provider === 'smtp' ? (smtp.host ?? '') : '');
    setPort(String(smtp.provider === 'smtp' ? (smtp.port ?? DEFAULT_PORT) : DEFAULT_PORT));
    setSecure(smtp.provider === 'smtp' && (smtp.secure ?? false));
    setUser(smtp.user ?? '');
    setFrom(smtp.from ?? '');
    setPassword('');
  }, [smtp]);

  if (!canManage || error) {
    return null;
  }

  const resend = provider === 'resend';
  const secretSaved = Boolean(smtp?.hasPassword) && smtp?.provider === provider;
  const ready = from.trim() !== '' && (resend ? password !== '' || secretSaved : host.trim() !== '');
  const sourceText =
    smtp?.source === 'database'
      ? 'Using the settings saved here.'
      : smtp?.source === 'environment'
        ? 'Using the environment variables. Save settings here to override them.'
        : 'Not set up yet. Email channels and email sign-in codes need this.';

  return (
    <div className="grid grid-cols-1 gap-4">
      <p className="text-sm text-muted-foreground">{sourceText}</p>

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <form
          className="grid grid-cols-1 gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const sender = { provider, password: password || undefined, from: from.trim() };
            sendTest.reset();
            save.mutate(
              resend
                ? sender
                : { ...sender, host: host.trim(), port: Number(port), secure, user: user.trim() || undefined },
              {
                onSuccess: () => toast.success('Email settings saved'),
                onError: (failure) => toast.error(failure.message),
              },
            );
          }}
        >
          <Tabs value={provider} onValueChange={(value) => { setProvider(value as EmailProvider); setPassword(''); }}>
            <TabsList className="w-full" aria-label="How to send email">
              <TabsTrigger value="smtp">SMTP server</TabsTrigger>
              <TabsTrigger value="resend">Resend API</TabsTrigger>
            </TabsList>
            <TabsContent value="smtp" className="grid gap-4 pt-2">
              <p className="text-sm text-muted-foreground">
                Some hosts block outbound SMTP (Railway allows it on Pro and above only). If tests time out, use Resend.
              </p>
              <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
                <FieldRow label="Host" htmlFor="smtp-host">
                  <Input id="smtp-host" value={host} onChange={(event) => setHost(event.target.value)} placeholder="smtp.example.com" />
                </FieldRow>
                <FieldRow label="Port" htmlFor="smtp-port">
                  <Input id="smtp-port" value={port} onChange={(event) => setPort(event.target.value)} inputMode="numeric" />
                </FieldRow>
              </div>
              <label className="flex items-center gap-3 text-sm">
                <Switch checked={secure} onCheckedChange={setSecure} />
                Use TLS from the start (turn on for port 465, off for 587)
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <FieldRow label="Username" htmlFor="smtp-user">
                  <Input id="smtp-user" value={user} onChange={(event) => setUser(event.target.value)} autoComplete="off" />
                </FieldRow>
                <FieldRow
                  label="Password"
                  htmlFor="smtp-password"
                  hint={secretSaved ? 'A password is saved. Leave this empty to keep it.' : undefined}
                >
                  <Input
                    id="smtp-password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                  />
                </FieldRow>
              </div>
            </TabsContent>
            <TabsContent value="resend" className="grid gap-4 pt-2">
              <p className="text-sm text-muted-foreground">
                Sends over HTTPS, so it works where SMTP ports are blocked. The From address must use a domain verified in
                Resend.
              </p>
              <FieldRow
                label="API key"
                htmlFor="resend-key"
                hint={secretSaved ? 'A key is saved. Leave this empty to keep it.' : undefined}
              >
                <Input
                  id="resend-key"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="off"
                  placeholder="re_..."
                />
              </FieldRow>
            </TabsContent>
          </Tabs>
          <FieldRow label="From address" htmlFor="smtp-from">
            <Input id="smtp-from" value={from} onChange={(event) => setFrom(event.target.value)} placeholder="Watchdog <alerts@example.com>" />
          </FieldRow>

          <div className="flex flex-wrap items-center gap-2">
            <Button pending={save.isPending} type="submit" disabled={save.isPending || !ready}>
              Save
            </Button>
            {smtp?.source === 'database' && (
              <Button
                type="button"
                variant="outline"
                disabled={clear.isPending}
                onClick={() => clear.mutate(undefined, { onSuccess: () => toast.success('Using environment settings'), onError: (failure) => toast.error(failure.message) })}
              >
                Use environment settings
              </Button>
            )}
            <DocsLink path="alerts/email#add-your-smtp-settings">Setup guide for email</DocsLink>
          </div>
        </form>
      )}

      {smtp?.configured && (
        <div className="grid gap-3 rounded-xl border p-4">
          <form
            className="flex flex-col gap-2 sm:flex-row sm:items-end"
            onSubmit={(event) => {
              event.preventDefault();
              sendTest.mutate(testAddress.trim(), { onSuccess: () => toast.success('Test email sent') });
            }}
          >
            <FieldRow label="Send a test email to" htmlFor="smtp-test" className="flex-1">
              <Input
                id="smtp-test"
                type="email"
                value={testAddress}
                onChange={(event) => setTestAddress(event.target.value)}
                placeholder="you@example.com"
              />
            </FieldRow>
            <Button pending={sendTest.isPending} type="submit" variant="outline" disabled={!testAddress.trim() || sendTest.isPending}>
              Send test email
            </Button>
          </form>
          {/* Stays on screen: the reason and the fix are too long for a toast. */}
          {sendTest.error && (
            <Alert variant="destructive">
              <TriangleAlert />
              <AlertDescription className="break-words">{sendTest.error.message}</AlertDescription>
            </Alert>
          )}
          <p className="text-xs text-muted-foreground">The test uses the saved settings.</p>
        </div>
      )}
    </div>
  );
}
