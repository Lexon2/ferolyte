import { describe, expect, it } from 'vitest';

import { FALLBACK_VERSIONS } from './resolve-minecraft-versions';

describe('scaffold fallback versions', () => {
  it('match the stable script modules of Minecraft 1.26.70', () => {
    expect(FALLBACK_VERSIONS).toMatchObject({
      server: '2.12.0',
      serverUi: '2.4.0',
      vanillaData: '1.26.70',
    });
  });
});
