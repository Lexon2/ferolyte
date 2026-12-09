---
'@ferolyte/pack': minor
'@ferolyte/cli': minor
'@ferolyte/common': patch
---

Minecraft Bedrock 1.26.70 rules (changelog 26.70, bedrock-samples `v1.26.70.3`; schemas and generated typings stay on `v1.26.60.5` until the next schema refresh):

- **Block `collisionBox` with a written `format_version` of 1.26.70 or newer** is written as `min` / `max` corners (`origin` / `size` are deprecated there): x and z move from -8..8 to 0..16 (`{ origin: [-8, 0, -8], size: [16, 8, 16] }` → `{ min: [0, 0, 0], max: [16, 8, 16] }`). An empty list or more than 32 boxes is an error. Older formats are unchanged.
- **Block `destructibleByMining.secondsToDestroy` with a written `format_version` of 1.26.70 or newer** is written as `base_time_to_destroy` (renamed and required by the game; same unit — vanilla calcite writes 0.75, its hardness). Older formats keep `seconds_to_destroy`.
- **`version: '1.26.70'`** is suggested for blocks and server entities.
- **Scaffold fallback versions** (offline `create`) follow Minecraft 1.26.70: `@minecraft/server` 2.12.0, `@minecraft/server-ui` 2.4.0, `@minecraft/vanilla-data` 1.26.70.
