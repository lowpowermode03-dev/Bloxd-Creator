# Browser parity roadmap

This checklist is derived from the modules and operators in the uploaded `Bloxd To Blender.zip`. The web port must replace Blender-specific APIs with browser-native equivalents (Three.js, WebGL/WebGPU, Web Audio, and browser file APIs).

## Player rigs and cosmetics
- [ ] Create, select, rename, duplicate, delete, and make editable player rigs.
- [ ] Support player families, rig settings, joint offsets, NPC shapes, and NPC creation.
- [ ] Compose player skins from atlas regions and addon layers.
- [ ] Add presets, randomize appearance, save skin, and restore settings.
- [ ] Add armour pieces, full armour sets, clear/reset, and material variants.
- [ ] Support legacy player rigs and legacy held-item workflows.

## Parts, held items, and nametags
- [ ] Browse/search held items, block models, sprites, and model variations.
- [ ] Attach held items to hand bones with stance/grip presets.
- [ ] Edit/reset grip and aim poses; support look-at and arm follow.
- [ ] Compose NPC outfits and player parts from catalog data.
- [ ] Generate nametags with rank icons, role labels, boxes, and camera-facing behavior.

## Animation
- [ ] Create animation clips and key poses.
- [ ] Insert/delete keys, reset pose, mirror pose, and fit timeline.
- [ ] Support interpolation modes and loop generation.
- [ ] Convert game-space transforms to rig-local transforms.
- [ ] Sample mob animation channels and reproduce easing/expressions.
- [ ] Provide timeline scrubbing, playback, export, and deterministic tests.

## Replay reconstruction
- [ ] Decode replay bytes, including the source format's decryption/reader path.
- [ ] Reconstruct players, outfits, armour, held items, and entity tracks.
- [ ] Interpolate player/entity motion and animate bones.
- [ ] Reconstruct block edits and animated block meshes.
- [ ] Reconstruct vehicles, mobs, thrown items, attachments, and particles.
- [ ] Reconstruct sounds, shots, hit effects, camera, sky, and first-person view.
- [ ] Export a complete replay scene with timing and audio controls.

## Terrain and schematics
- [ ] Parse and write the complete schematic format, including chunk data and RLE IDs.
- [ ] Decode block IDs, names, models, panes, textures, lighting, and unknown blocks.
- [ ] Generate chunk meshes and preserve block rotations/variants.
- [ ] Import, paste, clear, edit, and export terrain.
- [ ] Add block search, ray picking, placement brush, hotbar, and inventory.
- [ ] Generate procedural ground and implement terrain/world preview.

## Shaders, lighting, and rendering
- [ ] Port world lighting, tint, fog, object fog, underwater detection, and underwater fog.
- [ ] Port water surface waves, caustics, and related shader groups.
- [ ] Port sun position, sky, clouds, time-of-day animation, and lighting updates.
- [ ] Provide browser rendering presets, camera controls, and image export.

## Compatibility and quality
- [ ] Validate model, texture, animation, replay, and schematic outputs against original test fixtures.
- [ ] Add browser tests for file parsing and export round trips.
- [ ] Keep all core operations usable on iPhone/iPad as well as desktop.
- [ ] Avoid Blender/Python runtime dependencies in production.

## Current status
The initial committed browser workspace provides GLB/GLTF import/export, a Three.js viewport, basic transform/material controls, embedded animation playback, session asset browsing, JSON replay inspection, and schematic metadata inspection. Items above are not complete until implemented and tested; the current app is not full parity.
