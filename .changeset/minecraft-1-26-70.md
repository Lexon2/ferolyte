---
'@ferolyte/pack': minor
'@ferolyte/cli': minor
'@ferolyte/common': patch
---

Minecraft Bedrock 1.26.70 (changelog 26.70): schemas pinned to bedrock-samples `v1.26.70.3` (Blockception stays on `c2859d0`), typings regenerated.

- **Block `collisionBox` with a written `format_version` of 1.26.70 or newer** is written as `min` / `max` corners (`origin` / `size` are deprecated there): x and z move from -8..8 to 0..16 (`{ origin: [-8, 0, -8], size: [16, 8, 16] }` → `{ min: [0, 0, 0], max: [16, 8, 16] }`). An empty list or more than 32 boxes is an error. `min` / `max` boxes are typed and written back as `origin` / `size` for older formats. A collision shape id (`collisionBox: 'myaddon:shape'`, VoxelShape experiment) is typed; below format 1.26.70 it is an error.
- **Block `destructibleByMining`**: `secondsToDestroy` and the new `baseTimeToDestroy` are the same value (renamed and required by the game in 1.26.70; same unit — vanilla calcite writes 0.75, its hardness). It is written as `base_time_to_destroy` from format 1.26.70 (0 when omitted) and as `seconds_to_destroy` before; setting both is an error.
- **New typed fields**: block `blockEntity.container.showUiOnInteraction`, `jukeboxPlaylistSource`; entity `projectile.onHit.impactDamage.scaleDamageWithDifficulty` / `deathMessageOverride`, `teleport.canTeleportIntoLiquid` / `onTeleportSound` / `targetTeleportDistance` / `targetTeleportOffset`, the reworked `trail` (`extent`, `offset`, `placementChecks`, `placementConditions`, `placeOnlyOnBlockPositionChange`, `shape`; the old `radius` / `replaceableBlocks` / `spawnFilter` / `spawnOffset` / `forceReplaceMatchedBlocks` are not written from format 1.26.70), `canStandOnBrittleIce`, `triggerOnEndWhenInterrupted` on `timerFlag1`..`3`; effect `freezing` and particle `iceballbreak` in the enums. 1.26.70-only entity fields warn in older formats.
- **`version: '1.26.70'`** is suggested for blocks, server entities and items.
- **Scaffold fallback versions** (offline `create`) follow Minecraft 1.26.70: `@minecraft/server` 2.12.0, `@minecraft/server-ui` 2.4.0, `@minecraft/vanilla-data` 1.26.70.
