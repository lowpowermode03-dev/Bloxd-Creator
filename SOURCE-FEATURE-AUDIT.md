# Bloxd source and asset feature audit

Audit date: 2026-12-26  
Target application: `lowpowermode03-dev/Bloxd-Creator`

This audit records what was actually available to inspect. It deliberately separates source-backed feature evidence from features already implemented in this browser editor. It is not a claim that every live Bloxd server subsystem or every current client bundle has been recovered.

## Sources inspected

| Source | Inspected contents | Boundary |
| --- | --- | --- |
| `Bloxd-Studio-Web-Port.zip` | 4,386 archive entries; selected JavaScript parsers; player, block, item, mob, animation and cosmetic catalogs; GLB, PNG and OGG assets | A derived browser-port package, not the complete original Blender add-on source. |
| `Bloxdy/texture-packs` | Full recursive Git tree on `main`: 7,213 entries and 5,527 image assets | Public texture-pack repository. It does not contain every player cosmetic or every asset in the derived web-port package. |
| `bloxd-io-full-site-offline.zip` | 500 archive entries; 1 captured HTML document; 64 Bloxd client JavaScript chunk files (about 18.4 MB) plus third-party scripts and static assets | An incomplete offline capture. It is not a complete copy of the live Bloxd website or its backend. |
| `lowpowermode03-dev/Bloxd-2022` | Repository source and asset tree; 1,604 images | A separate 2022-era BloxdHop recreation and texture-pack baseline, not current Bloxd source. |
| Official Bloxd shader block-texture documentation | Current published texture identifier reference | A texture-ID reference, not the full rendered game source. |

The full original `Bloxd To Blender.zip` is documented as 48,500,545 bytes and split into `inspiration/Bloxd-To-Blender.zip.part1` and `part2`. Neither part is currently present in the repository or in the available user Library files. The restore workflow therefore cannot reconstruct the original archive yet. Do not treat the available web-port package as proof that every original Blender Python module has been reviewed.

## Available web-port package inventory

The derived web-port package contains the following browser-usable data and assets:

| Area | Observed inventory | Feature evidence |
| --- | ---: | --- |
| Texture and preview images | 2,765 PNG files in the overall package | Block textures, player atlas and cosmetic atlases, previews, mob atlases, attachments and armour artwork. |
| 3D models | 1,058 GLB files in `assets/bloxd-parts`; 44 additional GLB mob models | Block models, held items, attachments, player/NPC parts and mob bodies. |
| Audio | 464 OGG files | Sound library and audio-preview/export workflows. |
| Cosmetics registry | 10 slots and 950 catalog entries | Skin, eyes, eyebrows, head, body, legs, shoes, hat, back and hands. |
| Character presets | 54 | Named player/NPC appearance presets. |
| Cosmetic atlas index | 746 entries | Atlas-region mapping and preview composition. |
| Item registry | 651 items | Held item and inventory catalog. |
| Block registry | 728 block entries | Block metadata and face/material mapping. |
| Block ID registry | 4,211 keys | Numeric ID lookup and data validation. |
| Block model registry | 396 entries | Named special block models, scale, offset and model references. |
| Pane registry | 8 entries | Pane/glass-specific block handling. |
| NPC shapes | 30 | NPC/player-family shape presets. |
| Emotes | 11 | Wave, clap, point, shrug, cheer, sit, bee-fly, bow, jester dance, shiver and snow angel. |
| Animation clips | 75 keys in `clips.json` | Vehicle, cosmetic, pet, prop and other authored animations. |
| Mob animation definitions | 23 variables, 431 expressions, 91 clips and 91 bindings | Expression-driven mob animation and per-entity animation binding. |
| Mob model catalog | 44 GLB models with 253 PNG assets in the mob folder | Mob previews, atlases, default variations and model rendering. |
| Held-item catalog | 616 GLB models and 1,378 PNG assets in the held folder | Held-item preview, selection, grip/attachment and model export. |
| Block-model catalog | 342 GLB models plus catalog metadata | Browser block-model browser and scene placement. |
| Attachment catalog | 100 GLB models plus attachment textures | Cosmetic/back/hand/arm/body attachment fitting. |
| Armour textures | 67 PNG files in the armour folder | Armour set preview and material/skin-slot composition. |

The package also includes source helper scripts such as `parse_catalog.js`, `parse_items.js`, `parse_block_models.js`, `read_anims.js`, `read_clips.js`, `read_mob_anims.js`, `read_bxan.js`, `read_block_light.js` and `jslit.js`. These are data-extraction/format-reading helpers shipped with the derived port, not the complete game client or complete original Blender add-on source.

## Public upstream texture library committed to this project

The current `textures-manifest.json` was built from the complete recursive tree of `Bloxdy/texture-packs` on branch `main`. It indexes all 5,527 image files by path, pack, image kind, byte size and Git blob SHA.

| Pack / collection | Images |
| --- | ---: |
| Default | 2,104 |
| Default 2 | 640 |
| H4des | 677 |
| JamBloxds | 614 |
| January 16x16 (`jamBloxds16x16`) | 521 |
| Tiny Bits | 411 |
| Bare Blox Bones | 276 |
| Simple Better | 276 |
| Example texture pack | 8 |
| **Total** | **5,527** |

The current default collection includes 2,074 texture images and 30 skybox face images. The application displays images directly from the upstream raw GitHub URLs; this keeps the repository lean and avoids silently mirroring assets whose redistribution permissions have not been independently established. This requires an internet connection and means an upstream deletion or rename can make a preview unavailable.

Bloxd's official shader documentation currently lists 1,034 block texture identifiers. Those identifiers are not interchangeable with the 5,527 images: the texture-pack repository also contains pack variants, skybox faces, examples and non-block imagery. The UI currently catalogs pack images; full identifier-to-face/animation matching remains a roadmap task.

## Features found in the available source material

These are source-backed feature areas to translate into browser-native workflows:

1. **Character/cosmetic studio** — atlas layout and region lookup; 10 cosmetic slots; 54 presets; attachable meshes; body/skin colors; preview generation; layered outfits; cape and rank/icon assets.
2. **Rig and animation authoring** — named bones, model/atlas pairs, animation clip metadata, mob expression variables, 431 expression definitions, 91 mob clip bindings, timeline sampling, easing/interpolation and export validation.
3. **Mob/NPC studio** — 30 NPC shape definitions; 44 mob GLB models; mob atlases and variations; animation assignment; preview capture; per-mob rig/shape settings.
4. **Block and item browser** — 4,211 numeric block-ID entries, 728 block catalog entries, 396 special model entries, 651 items, pane variants, block lighting metadata, face texture mapping, inventory/held-item previews.
5. **Attachment and armour tools** — 100 attachment GLBs; 67 armour images; attachment point metadata; model offsets/scale; material variants; per-part previews.
6. **Audio browser** — 464 OGG assets; audio preview, audition, category search and export.
7. **World/terrain authoring** — block placement and model catalogs, block lights, pane definitions, terrain assets and schematic parser evidence.
8. **Replay and effects** — offline client bundle contains replay-related identifiers and substantial animation/entity/render code; the derived package contains animation readers and entity assets. Full replay binary reconstruction is not proven by the offline capture.
9. **Rendering/material tools** — texture packs, skybox faces, image atlases, material/lighting references, block light data, fog/water/shader-related symbols in the client bundles.
10. **Game/editor surfaces** — the partial client bundle contains editor/creative, map, gameplay, quest, inventory, social, lobby, matchmaking and network-related code references. These string matches show where features may exist; they do not prove each complete flow is contained in the captured files or available to a standalone editor.

## Client-bundle scan results

The incomplete offline website capture contains 64 Bloxd client chunks totalling approximately 18.4 MB. A lexical scan of these minified chunks found references distributed across the following groups:

| Source area | Chunks containing matching terms | String matches |
| --- | ---: | ---: |
| Blocks, world and terrain | 48 | 10,202 |
| Rendering, textures and shaders | 41 | 10,048 |
| Entities, mobs, pets and mounts | 39 | 4,096 |
| Gameplay, inventory and progression terms | 45 | 6,329 |
| Editor, creative and map terms | 51 | 7,091 |
| Networking, multiplayer and lobby terms | 36 | 2,806 |
| Character and cosmetic terms | 23 | 2,544 |
| Audio, sound and effects terms | 34 | 2,614 |
| Animation and rig terms | 25 | 1,788 |
| Replay and spectating terms | 12 | 1,056 |

These counts are lexical matches in minified bundle text, not counts of separate features or proof that every related module was fully recovered. Third-party scripts and bundled libraries were excluded from this scan.

## Translation priorities for Bloxd Studio

Recommended next implementation order, based on the strongest source data available:

1. **Character compositor** — use the 746-entry atlas index, 950 cosmetic entries and 54 presets to build real layered player preview rather than primitive-only clothing.
2. **Mob/NPC browser** — load the 44 mob GLBs, variations and previews; expose the 30 NPC shapes and link available mob clips.
3. **Block/item catalog** — searchable 728-block / 651-item dataset, 396 special block models, face textures, panes, block lights and 4,211 numeric ID resolution.
4. **Held-item/attachment fitting** — use the 616 held-item models and 100 attachment models with grip, bone-anchor and offset presets.
5. **Animation graph and clip editor** — parse expression definitions and clips as actual channels with safe evaluation, keyframe sampling and per-rig binding.
6. **Audio and effects browser** — preview the 464 OGG assets and associate source effect assets with animation/replay timelines.
7. **Native replay decoder and full scene builder** — port the actual replay reader/format rather than guessing JSON field names; reconstruct actors, equipment, entity paths, block edits, audio and camera from real fixtures.
8. **World and material parity** — full schematic read/write, block lighting, water/fog/sky, texture animation and browser equivalents of source shader/material operators.

## Implemented in Bloxd-Creator at this audit

- Searchable, pack-filtered browser for all 5,527 image assets in the public upstream texture-pack repository.
- Lazy image previews, original-image links and a button to apply the selected image to all meshes of the current model.
- Three.js GLB/GLTF import/export, existing player-rig workspace, armour fitting, expression animation, JSON replay scene reconstruction, terrain placement and world settings.

## Known limits

- The original split Blender add-on archive parts are missing; the full original add-on source cannot yet be audited.
- The offline Bloxd website capture contains only one HTML page and is not a complete copy of Bloxd.io or its backend.
- Texture-pack images are remote-loaded, not locally mirrored; the user needs internet access for previews.
- The upstream pack README documents the pack structure, but complete redistribution/license provenance for every pack/image has not been verified. Do not claim the images are all licensed for re-hosting.
- The current texture browser does not yet compose player atlases or associate all 1,034 block texture identifiers with face variants/animation frames.
- The existing armour fitter still uses primitive generated meshes. The expression editor currently supports seven named starter-rig joints. The replay builder handles heuristic JSON structures, not the native binary replay format.
- Source-code string presence does not equal feature parity. Every ported workflow needs fixtures and browser tests before being marked complete.


## Newly supplied `bloxd-studio.zip` inspection (2026-12-27)

The additional user-provided archive contains 2,577 files (46,363,542 bytes uncompressed; 29,363,577-byte ZIP). It is the built RolyPolyLabs browser studio, not the missing Blender add-on. Its `studio/index.html` loads `assets/index-hycSFw6u.js` and `assets/index-DBrxce_L.css`, with the matching 2,633-entry asset tree. The archive includes a 2.4 MB block registry binary, 1.1 MB rig binary, catalog JSON, held-item model binaries, Draco decoder/WASM assets, mob animation data, font files and a large sound library.

The source app HTML exposes a full animation-editor shell: 3D viewport, Outliner, Properties, timeline, status/progress, HUD, and keyboard-shortcut reference. The shortcut reference documents selection, pose mode, transform gizmos, key insertion/deletion, keyframe clipboard, undo/redo, pose mirroring, camera views, block placement, play mode, image capture and video export. The launcher README describes player/mob posing, keyframing, take recording and a Blender reference companion.

The archive's index references the same hashed JS/CSS entry filenames as the upstream public repository's current built index. This project now exposes that original studio at `/animate.html` via an iframe to `https://rolypolylabs.github.io/bloxd-studio/`. This is a live upstream embed, not a self-hosted import of the ZIP. The archive has not been unpacked into this repository; all original app assets remain served by the upstream host. The browser-based custom workspaces remain available on the main app and the Blender reference remains a separate experimental external embed.
