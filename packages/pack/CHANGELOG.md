# @ferolyte/pack

## 0.9.0

### Minor Changes

- 2eb68ed: Minecraft Bedrock 1.26.70 (changelog 26.70): schemas pinned to bedrock-samples `v1.26.70.3` (Blockception stays on `c2859d0`), typings regenerated.

  - **Block `collisionBox` with a written `format_version` of 1.26.70 or newer** is written as `min` / `max` corners (`origin` / `size` are deprecated there): x and z move from -8..8 to 0..16 (`{ origin: [-8, 0, -8], size: [16, 8, 16] }` → `{ min: [0, 0, 0], max: [16, 8, 16] }`). An empty list or more than 32 boxes is an error. `min` / `max` boxes are typed and written back as `origin` / `size` for older formats. A collision shape id (`collisionBox: 'myaddon:shape'`, VoxelShape experiment) is typed; below format 1.26.70 it is an error.
  - **Block `destructibleByMining`**: `secondsToDestroy` and the new `baseTimeToDestroy` are the same value (renamed and required by the game in 1.26.70; same unit — vanilla calcite writes 0.75, its hardness). It is written as `base_time_to_destroy` from format 1.26.70 (0 when omitted) and as `seconds_to_destroy` before; setting both is an error.
  - **New typed fields**: block `blockEntity.container.showUiOnInteraction`, `jukeboxPlaylistSource`; entity `projectile.onHit.impactDamage.scaleDamageWithDifficulty` / `deathMessageOverride`, `teleport.canTeleportIntoLiquid` / `onTeleportSound` / `targetTeleportDistance` / `targetTeleportOffset`, the reworked `trail` (`extent`, `offset`, `placementChecks`, `placementConditions`, `placeOnlyOnBlockPositionChange`, `shape`; the old `radius` / `replaceableBlocks` / `spawnFilter` / `spawnOffset` / `forceReplaceMatchedBlocks` are not written from format 1.26.70), `canStandOnBrittleIce`, `triggerOnEndWhenInterrupted` on `timerFlag1`..`3`; effect `freezing` and particle `iceballbreak` in the enums. 1.26.70-only entity fields warn in older formats.
  - **`version: '1.26.70'`** is suggested for blocks, server entities and items.
  - **Scaffold fallback versions** (offline `create`) follow Minecraft 1.26.70: `@minecraft/server` 2.12.0, `@minecraft/server-ui` 2.4.0, `@minecraft/vanilla-data` 1.26.70.

### Patch Changes

- Updated dependencies [2eb68ed]
  - @ferolyte/common@0.9.0

## 0.8.1

### Patch Changes

- @ferolyte/common@0.8.1

## 0.8.0

### Minor Changes

- **`menuCategory.group` is written with a namespace.** The game rejects an unprefixed group (`string must be prefixed with a namespace`) and then drops the item's other components. The type now takes `'minecraft:itemGroup.name.<group>'` and namespaced catalog groups (`'<namespace>:<group>'`); the old unprefixed `'itemGroup.name.<group>'` still type-checks and is written as `minecraft:itemGroup.name.<group>`. Any other value without a namespace is an error. `check` also reports an unprefixed group in a plain JSON item or block of the packs (error).
- **Minecraft Bedrock 1.26.60.** Schemas and generated typings are refreshed from bedrock-samples `v1.26.60.5` and the current Blockception schemas.

  - `version` suggestions: server entities `1.26.30`–`1.26.60`, blocks `1.26.60` (items stay at `1.26.50`). Default `format_version`s are unchanged.
  - Entity format 1.26.60 is parsed strictly by the game. At server entity `version` 1.26.60+ the SDK writes the accepted shapes: a single `rideable.seats` entry, `healable.items[].effects` entry, `spellEffects.removeEffects` string and `transformation` sound become lists, an `addEffects` effect name becomes `{ effect }`, a number `transformation.delay` becomes `{ value }` (`rangeMin` / `rangeMax` there is an error), a number `movementJump.jumpDelay` / `economyTradeTable.curedDiscount` / `maxCuredDiscount` becomes `{ min, max }`. `timer.time` is written as `{ min, max }` from format 1.26.50 (`[10, 14]` used to stay an array). Older formats keep the shapes as written.
  - Block format 1.26.60 writes a single `collisionBox` as a list.
  - New typed fields: `rideable.dismountMode: 'look_direction'` (the schema's `'looking'` is not accepted by the game), `trail.replaceableBlocks` / `radius` / `forceReplaceMatchedBlocks`; experimental block components `enchantmentPowerTransmitter`, `vibrationProperties`, `neighborChange`, `blockEntity.entityStorage` / container `title`, `collisionBox` `min` / `max`. Item `durabilitySensor` / `swingSounds` / `useModifiers.startSound` take any sound id.
  - Typings follow the 1.26.60 schemas: some fields the official schemas no longer have (for example `sendEvent` top-level `castDuration` / `lookAtTarget` / `sequence`, which belong in `eventChoices`) are now unknown-field errors and are not written.
  - `ferolyte init` fallback script module versions (used offline): `@minecraft/server` 2.11.0, `@minecraft/server-ui` 2.3.0, `@minecraft/vanilla-data` 1.26.60.

- **`rideable.onRiderEnterEvent` / `onRiderExitEvent` are event id strings.** The game accepts only a string there (the event runs on the ridden entity) and ignored the event object the type used to allow. The type is now `string`; an event object is an error naming the string form (`write onRiderExitEvent: 'ns:seat_exit'`) and its `event` is written as the string.

### Patch Changes

- @ferolyte/common@0.8.0

## 0.7.0

### Minor Changes

- 6231800: Fixes from the third change request (Minecraft 1.26.52):

  - **Type resolution:** the bare `@ferolyte/pack` import type-checks under `moduleResolution: "node"` (the `typesVersions` wildcard used to remap the root to `dist/dist/index.d.ts`), and `@ferolyte/common/types` resolves under `bundler` / `nodenext` (new explicit `./types` export). A test type-checks a consumer project per resolution mode (`node`, `bundler`, `nodenext`).
  - **New `check` warnings for Molang** that the game loads silently: `!` applied to one side of a comparison (`!v.a == 'x'` is `(!v.a) == 'x'`) and `!` applied to a string literal (`not('v.a == 1')` writes `!'v.a == 1'`). They are reported in every string of entities, client entities, attachables, render controllers, items, blocks and animation controllers built from `.ts`, and `--strict` makes them errors.
  - **`multiBlock` trait requirements:** an error when the block has no `movable` component (typed or `rawComponents`), an error for `placementFilter` in a permutation, and a warning naming the Upcoming Creator Features toggle when the block format is below 1.26.40 (it replaces the horizontal-direction warning there).
  - **`materialInstances.*.ambientOcclusion` changes output:** from block format 1.26.20 a boolean is written as a number (`true` → `1`, `false` → `0`), because the game rejects a boolean there. This also applies inside `itemVisual` / `embeddedVisual` and in permutations. Numbers up to 10 (the exponent) are accepted.
  - Docs: the `/connect` WebSocket lives for the game session, not per world, so `clients` can be connected without a loaded world.

### Patch Changes

- Updated dependencies [6231800]
  - @ferolyte/common@0.7.0

## 0.6.0

### Minor Changes

- a9eff27: Fixes found by testing generated content in the game (Minecraft 1.26.50 – 1.26.52):

  - **`blockPlacer.useOn`** takes block names and descriptors like `placement_filter`: `useOn: ['minecraft:farmland']` is written as is (it used to be rejected).
  - **Boolean `boneVisibility`** is typed as a Molang string; a boolean value (JS users, old projects) is written as `'true'` / `'false'` with a warning that names the bone, so the block is valid for the game.
  - **Block `components.tags` changes output:** with a written `format_version` of 1.26.20 or newer it is `"minecraft:tags": [...]` (the `tag:<name>` keys are rejected there); older versions keep `tag:<name>`. `rawComponents['minecraft:tags']` still wins. The block default version follows `minGameVersion` from 1.26.40 on.
  - **`redstoneProducer.stronglyPoweredFace`** is one face (`'up' | 'down' | 'north' | 'south' | 'east' | 'west'`), as the game requires; a one-element list is unwrapped with a warning, a longer list is an error.
  - **No false "unknown terrain texture key" warnings** for vanilla keys (`stone`, `planks`, …) , vanilla item atlas keys and vanilla loot tables (`loot_tables/empty.json`); the lists are generated from the vanilla samples (`npm run schemas:vanilla-keys`).
  - **New reference checks (warnings):** block `loot` paths, `geometry.culling` and `geometry.cullingShape` that no file of the pack declares (`loot_tables`, `block_culling/*.json`, `shapes/*.json`).
  - **`spawnEggName`** on server entities names the spawn egg separately from `displayName` (unset: unchanged behaviour).
  - Codegen: patches may use `$set` (JSON pointer replace); all patches are registered before any component is resolved, so components that `$ref` another component file see its patch.

### Patch Changes

- Updated dependencies [a9eff27]
  - @ferolyte/common@0.6.0

## 0.5.0

### Patch Changes

- 21b50c7: Content SDK fixes:

  - **Bare Molang queries** (`q.isMoving`, `q.allAnimationsFinished`, …) no longer fail with "could not be cloned": every builder's `cloneConfig()` copies plain data and keeps Molang values by reference (`cloneConfig` helper in `@ferolyte/common`). `client entity` `scripts.animate` also accepts them in the types.
  - **Block states** accept lists of integers or booleans (one type per state, 1–16 unique values), as vanilla does; mixed types, fractions, duplicates and long lists get a clear error.
  - **Entity events** with `stopMovement` set to one flag or `{}` are written (only the given flags); an event that cannot be converted is now an error naming it instead of silently disappearing.
  - **Typed ids:** `check` refreshes `.ferolyte/types/ids.ts`; a missing ids file is bootstrapped first (placeholder ids), so content that imports ids of other content, even mutually, builds from a clean project in one `check` / `run`; when ids change after a pass, only the files that import them are evaluated again (no extra pass otherwise). New ids `BpAnimationId` and `BpAnimationControllerId` (`AnimationId` / `AnimationControllerId` stay resource pack ids).
  - **Exports:** `EntityComponentGroup` and `EntityEvents` types from `@ferolyte/pack` and `@ferolyte/pack/entity`.
  - **Integer fields:** generated types carry an `@integer` note, and the validator says "Must be an integer (whole number)" (`knockbackRoar`, …).
  - **Format versions:** namespaced custom components in files written with a `format_version` older than 1.21.90 get a warning that names the fix (`version: '1.21.90'`); the docs state the default version of every content type and what `minGameVersion` does. The default output version is unchanged.

- Updated dependencies [21b50c7]
  - @ferolyte/common@0.5.0

## 0.4.0

### Minor Changes

- e21faeb: New content types, all generated from the Bedrock schemas and validated like components (unknown fields are reported with a hint and not written):

  - **Attachables** (`*.att.ts` → RP `attachables/`): `createAttachable`, sharing the render description (geometry, textures, materials, animations with options, scripts, render controllers) with client entities.
  - **Render controllers** (`*.rc.ts` → RP `render_controllers/`): `createRenderController`; several builders in one file are written into one JSON; Molang v2 everywhere; id prefix `controller.render.` is checked.
  - **Recipes** (`*.recipe.ts` → BP `recipes/`): `shapedRecipe`, `shapelessRecipe`, `furnaceRecipe`, `brewingMixRecipe`, `brewingContainerRecipe`, `smithingTransformRecipe`, `smithingTrimRecipe` and the `createRecipe({ type })` dispatcher. Item shorthands (`'ns:item'`, `'ns:item:2'`, `{ item, count }`, `{ tag }`), default station tags, `unlock`, and checks for the pattern against `key` (unknown symbol, unused key, at most 3×3) and empty results.
  - **Spawn rules** (`*.spawn.ts` → BP `spawn_rules/`): `createSpawnRule({ identifier, populationControl, conditions })` with generated conditions (`weight`, `densityLimit`, `herd`, `biomeFilter`, …) and the shared filter format.
  - New entry points `@ferolyte/pack/attachable`, `/render-controller`, `/recipe`, `/spawn-rule`, `/documents`.
  - `createAttachableDocument`, `createRenderControllerDocument`, `createRecipeDocument`, `createSpawnRuleDocument` mirror the JSON file 1:1 in camelCase (escape hatch); `convertDocument` is the generic runtime behind them.
  - **Client entities:** new fields `animationControllers`, `heldItemScale`, `scripts.scaleX/scaleY/scaleZ`, `scripts.hideHeldItems`; `scripts.initialize` / `preAnimation` accept Molang v2 builders.

  ### Fixes
  - `spawnEgg` was written with camelCase keys (`baseColor`, `overlayColor`, `textureIndex`) in 0.3.0, which is not valid Minecraft JSON. It now writes `base_color`, `overlay_color` and `texture_index`.

  ### Breaking changes
  - None for existing content. The low-level document factories were never released under their former names.

### Patch Changes

- Updated dependencies [e21faeb]
  - @ferolyte/common@0.4.0

## 0.3.0

### Minor Changes

- 04dadc1: **Breaking:** `components.icon` now only references an `item_texture.json` key. The compiler no longer generates or merges `textures/item_texture.json` (it is copied as a normal resource pack file), and `resolveItemIcon`, `ItemBuilder.withPackConfig` and `ItemBuilder.getItemTextureEntries` were removed. A warning is logged when an icon value is a `textures/...` path.
- 04dadc1: Molang API v2: immutable `MolangExpr` / `MolangStatement` values, the `molang` tagged template, `q.*` / `v()` / `t()` / `c()` / `math.*` namespaces, precedence-aware operators (`and`, `or`, `not`, `ternary`, ...) and statements (`assign`, `ret`, `loop`, `forEach`). The mutable `Molang` class is deprecated. The `MolangStatement` type alias was renamed to `MolangStatementInput`.
- 04dadc1: Release 0.3.0:

  - **Entry points:** `@ferolyte/pack` (everything public) plus `/item`, `/block`, `/entity`, `/molang`, `/animation`; deep `content/...` imports keep working through `./*`. Auto-import and `moduleResolution: "bundler"` now resolve correctly.
  - **New content:** animation controllers (`createAnimationController`, `defineRpState`, `defineBpState`, files `*.ac.bp.ts` / `*.ac.rp.ts`), client entity animation options (`animations: { walk: { id, speed } }`), nested entity events, `displayName` for items, blocks and server entities (generated `.lang` files), open `version` strings, more block/item/entity components, `MinMaxRange` everywhere a range is expected.
  - **Docs for humans and agents:** JSDoc generated from the Bedrock schemas, `AGENTS.md` and `llms.txt` shipped in the package.
  - **Quality:** conformance tests against the Blockception schemas; many convertor fixes found by them.

  ### Breaking changes
  - **Item `icon`** is a texture key only (`item_texture.json` key); `textures/...` paths are no longer resolved.
  - **`components` no longer accept arbitrary camelCase keys.** Custom components go in as `'namespace:name'` keys (items/blocks); anything else unmodelled goes into `rawComponents`.
  - **`displayName`** is emitted through `texts/*.lang` (key-based) instead of inline text when the build knows the identifier.
  - **Molang:** the mutable `Molang` class is deprecated in favour of the v2 API; `MolangStatement` type renamed to `MolangStatementInput`.
  - **Package layout:** files are published under `dist/`; use the package `exports` instead of direct file paths.

- 04dadc1: Entity (components, behaviors, filters), item and block (components, traits) types, key renaming and validation are now **generated from the Bedrock schemas** (`npm run codegen`, patches for fields missing upstream). Every shape Minecraft accepts can be written (e.g. `destructibleByMining.itemSpecificSpeeds[].item = { tags: '…' }`, single values where lists are allowed, `breeds_with` maps, new 1.26.40/1.26.50 fields).

  ### Breaking changes
  - **Invalid content is reported instead of silently dropped.** Unknown fields are an error with a "Did you mean" hint and are not written; invalid values of known fields are written as given plus an error; unknown component keys are errors (only namespaced `ns:name` custom components pass through).
  - **Legacy SDK aliases are gone, the schema names are used:** `damageAbsorption.causes` → `absorbableCauses`, `blockPlacer.useOn` takes block descriptors, `apply_knockback_rules` `scalePreviousVelocity`/angle scales and `ranged_attack` `attackRadius*` are no longer mapped, removed `projectile` root fields are not emitted.
  - **Removed helpers/exports:** `convertWeaponReach`, `convertKineticWeaponConditions`, `ItemWeaponReachRange`/`ItemKineticWeaponConditions`, the per-component `create*` functions for blocks and items, the per-test filter interfaces' hand-written convertors, `entity*ConvertorsFactory`. Typed component interfaces keep their names (the `Item*Component` aliases still exist); `LootComponent` of blocks is exported as `BlockLootComponent` from the root barrel.
  - **Marker components** (`fireImmune`, …) accept `{}`, `true` or `{ value: false }` (omits the component); components whose schema is `boolean | {}` keep a bare boolean.
  - **Ranges:** a plain number stays a number where Minecraft accepts a range; other forms are written in the shape the schema asks for.
  - **Block traits:** `states`/`yRotation` are aliases of `enabledStates`/`yRotationOffset` (exactly one of the two spellings per trait).

### Patch Changes

- Updated dependencies [04dadc1]
- Updated dependencies [04dadc1]
  - @ferolyte/common@0.3.0

## 0.2.3

### Patch Changes

- 41d6998: Allow custom item tags in `createTags` instead of rejecting tags outside the vanilla allowlist. Only non-empty string validation remains.
- Updated dependencies [41d6998]
  - @ferolyte/common@0.2.3

## 0.2.2

### Patch Changes

- Fix CLI crash on startup (`ferolyte watch`, `ferolyte run`, etc.) caused by stale relative paths to `package.json` in `cli/index.ts` and `cli/commands/init.ts` after moving from `dist/cli/` to co-located `cli/` layout. Extend `verify:cli` to validate `createRequire()` paths in the published package.
- Updated dependencies
  - @ferolyte/common@0.2.2

## 0.2.1

### Patch Changes

- 7f15b27: Fix missing `compiler/scripts/*.js` in the published CLI package. The build script and `.npmignore` were skipping any `scripts/` directory, so `watch-esbuild.js` and related runtime modules were not compiled or published. Add `verify:cli` to catch broken relative imports and missing tarball files before release.
- Updated dependencies [7f15b27]
  - @ferolyte/common@0.2.1

## 0.2.0

### Minor Changes

- **Package layout:** `@ferolyte/common`, `@ferolyte/pack`, and `@ferolyte/cli` now ship compiled files next to their source structure (no `dist/` folder).
- **Scaffold:** new projects get Ferolyte path mappings without `/dist` in `tsconfig.json`.

### Patch Changes

- Updated dependencies [96c2946]
  - @ferolyte/common@0.2.0

## 0.1.0

### Major Changes

- Initial project setup

### Patch Changes

- Updated dependencies
  - @ferolyte/common@0.1.0
