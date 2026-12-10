import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import Ajv from 'ajv';
import { afterEach, describe, expect, it } from 'vitest';

import {
  ContentDiagnosticRecord,
  setContentDiagnosticSink,
} from '@ferolyte/common/content/diagnostics/content-diagnostic';
import { BlockBuilder } from '@ferolyte/pack/content/block/block-builder';
import { BlockComponents } from '@ferolyte/pack/content/block/interfaces/block-config';
import { ItemBuilder } from '@ferolyte/pack/content/item/item-builder';
import { EntityComponents } from '@ferolyte/pack/content/server-entity/interfaces/entity-components';
import { ServerEntityConfig } from '@ferolyte/pack/content/server-entity/interfaces/server-entity-config';
import { ServerEntityBuilder } from '@ferolyte/pack/content/server-entity/server-entity-builder';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const OFFICIAL = path.join(ROOT, '.cache/bedrock-samples/metadata/json_schemas');
const officialAvailable = existsSync(path.join(OFFICIAL, 'server/block_components/1.26.70'));

/** Validators of the official Mojang schemas (pinned bedrock-samples), by `$id`. */
const official = (() => {
  if (!officialAvailable) {
    return undefined;
  }
  const ajv = new Ajv({ strict: false, allErrors: true });
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const file = path.join(dir, name);
      if (statSync(file).isDirectory()) {
        walk(file);
      } else if (file.endsWith('.json')) {
        const schema = JSON.parse(readFileSync(file, 'utf8'));
        if (typeof schema.$id === 'string') {
          ajv.addSchema(schema, encodeURI(schema.$id).replace(/%25/g, '%'));
        }
      }
    }
  };
  walk(OFFICIAL);

  return (id: string, value: unknown) => {
    const validate = ajv.compile({ $ref: id });

    return validate(value) ? [] : validate.errors;
  };
})();

let records: ContentDiagnosticRecord[] = [];
setContentDiagnosticSink((record) => records.push(record), { silent: true });
afterEach(() => {
  records = [];
});

const errors = () => records.filter((r) => r.severity === 'error').map((r) => r.message);
const warnings = () => records.filter((r) => r.severity === 'warning').map((r) => r.message);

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

  it('writes min / max boxes as origin / size for older formats', () => {
    const corners = { min: [0, 0, 0], max: [16, 8, 16] } as const;

    expect(block('1.26.70', { collisionBox: corners })['minecraft:collision_box']).toEqual([corners]);
    expect(block('1.26.60', { collisionBox: corners })['minecraft:collision_box']).toEqual([slab]);
    expect(block('1.26.50', { collisionBox: corners })['minecraft:collision_box']).toEqual(slab);
    expect(
      block('1.26.60', {
        collisionBox: [
          { min: [6, 0, 6], max: [10, 16, 10] },
          { origin: [-8, 12, -8], size: [16, 4, 16] },
        ],
      })['minecraft:collision_box'],
    ).toEqual([
      { origin: [-2, 0, -2], size: [4, 16, 4] },
      { origin: [-8, 12, -8], size: [16, 4, 16] },
    ]);
    expect(errors()).toEqual([]);
  });

  it('writes a collision shape id from format 1.26.70 and reports it for older formats', () => {
    expect(block('1.26.70', { collisionBox: 'minecraft:unit_cube' })['minecraft:collision_box']).toBe(
      'minecraft:unit_cube',
    );
    expect(block('1.26.70', { collisionBox: 'test:half' })['minecraft:collision_box']).toBe('test:half');
    expect(errors()).toEqual([]);

    block('1.26.60', { collisionBox: 'test:half' });
    expect(errors()).toEqual([expect.stringContaining("collision shape id: block format 1.26.70")]);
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

  it('writes baseTimeToDestroy under the name of the written format', () => {
    const mining = (version: string, destructibleByMining: BlockComponents['destructibleByMining']) =>
      block(version, { destructibleByMining })['minecraft:destructible_by_mining'];

    expect(mining('1.26.70', { baseTimeToDestroy: 0.75 })).toEqual({ base_time_to_destroy: 0.75 });
    expect(mining('1.26.60', { baseTimeToDestroy: 0.75 })).toEqual({ seconds_to_destroy: 0.75 });
    expect(
      mining('1.26.70', { itemSpecificSpeeds: [{ item: 'minecraft:iron_pickaxe', destroySpeed: 0.5 }] }),
    ).toEqual({
      base_time_to_destroy: 0,
      item_specific_speeds: [{ item: 'minecraft:iron_pickaxe', destroy_speed: 0.5 }],
    });
    expect(errors()).toEqual([]);
    expect(warnings()).toEqual([]);

    mining('1.26.70', { secondsToDestroy: 1, baseTimeToDestroy: 1 });
    expect(errors()).toEqual([expect.stringContaining('both secondsToDestroy and baseTimeToDestroy')]);
  });

  it('types the 1.26.70 block fields: container UI switch, jukebox playlist source', () => {
    const components = block('1.26.70', {
      blockEntity: { container: { slotCount: 9, showUiOnInteraction: false } },
      jukeboxPlaylistSource: {},
    });

    expect(components['minecraft:block_entity']).toEqual({
      container: { slot_count: 9, show_ui_on_interaction: false },
    });
    expect(components['minecraft:jukebox_playlist_source']).toEqual({});
    expect(errors()).toEqual([]);
  });

  it.skipIf(!officialAvailable)('emits block JSON valid against the official 1.26.70 schemas', () => {
    const components = block('1.26.70', {
      collisionBox: [slab, { origin: [-2, 8, -2], size: [4, 8, 4] }],
      destructibleByMining: {
        secondsToDestroy: 0.75,
        itemSpecificSpeeds: [{ item: 'minecraft:iron_pickaxe', destroySpeed: 0.5 }],
      },
      blockEntity: { container: { slotCount: 9, showUiOnInteraction: false } },
      jukeboxPlaylistSource: {},
    });
    const schema = (name: string) => `/server/block_components/1.26.70/${name}.json`;

    expect(official!(schema('Collision%20Box'), components['minecraft:collision_box'])).toEqual([]);
    expect(
      official!(schema('Collision%20Box'), block('1.26.70', { collisionBox: 'test:half' })['minecraft:collision_box']),
    ).toEqual([]);
    expect(
      official!(schema('Destructible%20By%20Mining'), components['minecraft:destructible_by_mining']),
    ).toEqual([]);
    expect(
      official!('/server/block_components/1.26.60/block_entity.json', components['minecraft:block_entity']),
    ).toEqual([]);
    expect(
      official!(schema('Jukebox%20Playlist%20Source'), components['minecraft:jukebox_playlist_source']),
    ).toEqual([]);
  });
});

describe('entity format 1.26.70', () => {
  const components = () =>
    entity('1.26.70', {
      projectile: {
        onHit: {
          impactDamage: {
            damage: { min: 4, max: 4 },
            scaleDamageWithDifficulty: false,
            deathMessageOverride: 'death.test.dart',
          },
        },
      },
      teleport: {
        canTeleportIntoLiquid: true,
        onTeleportSound: 'teleport',
        targetTeleportDistance: { min: -8, max: 8 },
        targetTeleportOffset: [2, 4, 2],
      },
      trail: {
        blockType: 'minecraft:snow_layer',
        extent: 1,
        offset: [0, 0, 0],
        placeOnlyOnBlockPositionChange: true,
      },
      canStandOnBrittleIce: {},
    } as EntityComponents);

  it('types the 1.26.70 entity fields', () => {
    const out = components();

    expect(out['minecraft:projectile'].on_hit.impact_damage).toEqual({
      damage: { min: 4, max: 4 },
      scale_damage_with_difficulty: false,
      death_message_override: 'death.test.dart',
    });
    expect(out['minecraft:teleport']).toMatchObject({
      can_teleport_into_liquid: true,
      on_teleport_sound: 'teleport',
      target_teleport_distance: { min: -8, max: 8 },
      target_teleport_offset: [2, 4, 2],
    });
    expect(out['minecraft:trail']).toMatchObject({ extent: 1, place_only_on_block_position_change: true });
    expect(out['minecraft:can_stand_on_brittle_ice']).toEqual({});
    expect(
      new ServerEntityBuilder({
        identifier: 'test:t',
        version: '1.26.70',
        components: {
          behaviors: { timerFlag1: { cooldownRange: 1, durationRange: 2, triggerOnEndWhenInterrupted: false } },
        },
      } as ServerEntityConfig).build() as any,
    ).toMatchObject({
      'minecraft:entity': {
        components: { 'minecraft:behavior.timer_flag_1': { trigger_on_end_when_interrupted: false } },
      },
    });
    expect(errors()).toEqual([]);
  });

  it('warns for a 1.26.70 field in an older format', () => {
    entity('1.26.60', { projectile: { onHit: { impactDamage: { scaleDamageWithDifficulty: false } } } });

    expect(warnings()).toEqual([expect.stringContaining('introduced in format version 1.26.70')]);
  });

  it.skipIf(!officialAvailable)('emits entity JSON valid against the official 1.26.70 schemas', () => {
    const out = components();
    const schema = (name: string) => `/server/entity/1.26.70/${name}.json`;

    expect(official!(schema('minecraft_projectile'), out['minecraft:projectile'])).toEqual([]);
    expect(official!(schema('minecraft_teleport'), out['minecraft:teleport'])).toEqual([]);
    expect(official!(schema('minecraft_trail'), out['minecraft:trail'])).toEqual([]);
  });
});

describe('item format 1.26.70', () => {
  it('writes projectile.minimumCriticalPower', () => {
    const item = new ItemBuilder({
      identifier: 'test:dart',
      version: '1.26.70',
      components: { projectile: { projectileEntity: 'test:dart', minimumCriticalPower: 0.9 } },
    }).build() as any;

    expect(item['minecraft:item'].components['minecraft:projectile']).toEqual({
      projectile_entity: 'test:dart',
      minimum_critical_power: 0.9,
    });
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
