import { describe, expect, it } from 'vitest';
import { SymbolicationService } from './symbolication.service';

const mapTo = (source: string) =>
  new TextEncoder().encode(JSON.stringify({ version: 3, sources: [source], names: [], mappings: 'AAAA' }));

describe('SymbolicationService cache', () => {
  it('reads the new map after a release is uploaded again', async () => {
    let upload = { content: mapTo('src/old.ts'), at: 1 };
    const service = new SymbolicationService({
      findRelease: async () => ({ id: 'r1' }),
      latestUploadAt: async () => upload.at,
      findByPaths: async (_: string, paths: string[]) => [{ filePath: paths[0], content: upload.content }],
    } as never);
    const symbolicate = () => service.symbolicate('p1', '1.0.0', [{ filename: '/assets/app.js', lineno: 1, colno: 1 }]);

    expect((await symbolicate())[0].filename).toBe('src/old.ts');
    upload = { content: mapTo('src/new.ts'), at: 2 };
    expect((await symbolicate())[0].filename).toBe('src/new.ts');
  });
});
