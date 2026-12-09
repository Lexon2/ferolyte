import { afterEach, describe, expect, it } from 'vitest';

import {
  ContentDiagnosticRecord,
  setContentDiagnosticSink,
} from '@ferolyte/common/content/diagnostics/content-diagnostic';
import { BlockBuilder } from '@ferolyte/pack/content/block/block-builder';
import { BlockComponents } from '@ferolyte/pack/content/block/interfaces/block-config';
import { EntityComponents } from '@ferolyte/pack/content/server-entity/interfaces/entity-components';
import { ServerEntityConfig } from '@ferolyte/pack/content/server-entity/interfaces/server-entity-config';
import { ServerEntityBuilder } from '@ferolyte/pack/content/server-entity/server-entity-builder';

let records: ContentDiagnosticRecord[] = [];
setContentDiagnosticSink((record) => records.push(record), { silent: true });
afterEach(() => {
  records = [];
});

const errors = () => records.filter((r) => r.severity === 'error').map((r) => r.message);

const block = (version: string, components: BlockComponents): Record<string, any> =>
  (new BlockBuilder({ identifier: 'test:b', version, components }).build() as any)['minecraft:block']
    .components;

const entity = (
  version: ServerEntityConfig['version'],
  components: EntityComponents,
): Record<string, any> =>
  (new ServerEntityBuilder({ identifier: 'test:e', version, components }).build() as any)[
    'minecraft:entity'
  ].components;

describe('block format 1.26.70', () => {
  const slab = { origin: [-8, 0, -8], size: [16, 8, 16] } as const;

  it('writes collision boxes as min / max corners (0..16 on x and z)', () => {
    expect(block('1.26.70', { collisionBox: slab })['minecraft:collision_box']).toEqual([
      { min: [0, 0, 0], max: [16, 8, 16] },
    ]);
    expect(
      block('1.26.70', {
        collisionBox: [
          { origin: [-2, 0, -2], size: [4, 16, 4] },
          { origin: [-8, 12, -8], size: [16, 4, 16] },
        ],
      })['minecraft:collision_box'],
    ).toEqual([
      { min: [6, 0, 6], max: [10, 16, 10] },
      { min: [0, 12, 0], max: [16, 16, 16] },
    ]);
    expect(block('1.26.70', { collisionBox: false })['minecraft:collision_box']).toBe(false);
    expect(errors()).toEqual([]);
  });

  it('keeps origin / size for older formats', () => {
    expect(block('1.26.60', { collisionBox: slab })['minecraft:collision_box']).toEqual([slab]);
    expect(block('1.26.50', { collisionBox: slab })['minecraft:collision_box']).toEqual(slab);
  });

  it('reports an empty list and more than 32 boxes', () => {
    block('1.26.70', { collisionBox: [] });
    block('1.26.70', { collisionBox: Array.from({ length: 33 }, () => slab) });

    expect(errors()).toEqual([
      expect.stringContaining('empty'),
      expect.stringContaining('33 boxes'),
    ]);
  });

  it('renames seconds_to_destroy to base_time_to_destroy (same unit)', () => {
    const mining = (version: string, destructibleByMining: BlockComponents['destructibleByMining']) =>
      block(version, { destructibleByMining })['minecraft:destructible_by_mining'];

    expect(
      mining('1.26.70', {
        secondsToDestroy: 1.5,
        itemSpecificSpeeds: [{ item: 'minecraft:iron_pickaxe', destroySpeed: 0.5 }],
      }),
    ).toEqual({
      base_time_to_destroy: 1.5,
      item_specific_speeds: [{ item: 'minecraft:iron_pickaxe', destroy_speed: 0.5 }],
    });
    expect(mining('1.26.70', true)).toBe(true);
    expect(mining('1.26.60', { secondsToDestroy: 1.5 })).toEqual({ seconds_to_destroy: 1.5 });
    expect(errors()).toEqual([]);
  });
});

describe('entity format 1.26.60 attack damage', () => {
  it('writes a [min, max] damage range as { min, max }', () => {
    expect(entity('1.26.60', { attack: { damage: [2, 4] } })['minecraft:attack'].damage).toEqual({
      min: 2,
      max: 4,
    });
    expect(entity('1.26.60', { attack: { damage: 3 } })['minecraft:attack'].damage).toBe(3);
    expect(errors()).toEqual([]);
  });
});
