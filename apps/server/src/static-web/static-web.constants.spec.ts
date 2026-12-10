import { describe, expect, it } from 'vitest';
import { APP_PAGE_PATH } from './static-web.constants';

describe('APP_PAGE_PATH', () => {
  it.each(['/', '/login', '/projects/4f1c/issues/9a2b', '/invite/Ab_c-123', '/settings/account/team'])(
    'serves the app for the page %s',
    (path) => {
      expect(APP_PAGE_PATH.test(path)).toBe(true);
    },
  );

  it.each(['/.env', '/.git/config', '/secrets.json', '/wp-login.php', '/backup/db.sql', '/app/.aws/credentials'])(
    'leaves %s to the 404 handler',
    (path) => {
      expect(APP_PAGE_PATH.test(path)).toBe(false);
    },
  );
});
