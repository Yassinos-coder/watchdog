const RELOADED_AT_KEY = 'watchdog.reloadedForNewBuild';
const RELOAD_COOLDOWN_MS = 10_000;

/**
 * A tab opened before an upgrade asks for page chunks the server no longer has. Reloading picks up
 * the new build; the cooldown stops a loop when the chunk is missing for another reason.
 */
export class StaleBuild {
  static init(): void {
    window.addEventListener('vite:preloadError', (event) => {
      const reloadedAt = Number(sessionStorage.getItem(RELOADED_AT_KEY) ?? 0);
      if (Date.now() - reloadedAt < RELOAD_COOLDOWN_MS) {
        return;
      }
      event.preventDefault();
      sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
      window.location.reload();
    });
  }
}
