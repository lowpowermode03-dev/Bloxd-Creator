# Browser parity roadmap

This checklist is derived from the modules and operators in the uploaded Bloxd To Blender.zip. Blender-specific APIs must be replaced with browser-native equivalents (Three.js, WebGL/WebGPU, Web Audio, and browser file APIs).

## Player rigs and cosmetics
- [ ] Create, select, rename, duplicate, delete, and make editable full player rigs.
- [ ] Support player families, rig settings, joint offsets, NPC shapes, and NPC creation.
- [ ] Compose player skins from atlas regions and addon layers.
- [ ] Add presets, randomize appearance, save skin, and restore settings.
- [ ] Add armour pieces, full armour sets, clear/reset, and material variants.
- [ ] Support legacy player rigs and legacy held-item workflows.
- [x] Generate a basic editable humanoid starter rig with named joints.
- [x] Apply simple skin/clothing material colors.
- [x] Port original player rig geometry, 11-bone hierarchy, binary decoder, skin atlas and source catalog.
- [x] Bundle original cosmetic attachment textures and source armour geometry/material atlas.
- [ ] Finish all NPC player families and complete the cosmetic UI for every catalog slot.

## Parts, held items, and nametags
- [ ] Browse/search held items, block models, sprites, and model variations.
- [x] Attach simple held-item placeholder geometry to the right hand.
- [ ] Implement source catalog models, stance/grip presets, and held-item conversion.
- [ ] Edit/reset grip and aim poses; support look-at and arm follow.
- [ ] Compose NPC outfits and player parts from catalog data.
- [ ] Generate nametags with rank icons, role labels, boxes, and camera-facing behavior.

## Animation
- [x] Create basic animation clips for the generated starter rig.
- [x] Insert/delete pose keys and scrub the timeline.
- [x] Play interpolated keyframes and export the generated clip in GLB.
- [ ] Support interpolation modes, mirror pose, loop generation, and fit timeline.
- [ ] Convert game-space transforms to rig-local transforms.
- [x] Convert the 21 source player animation clips into browser animation tracks.
- [ ] Sample mob animation channels and reproduce easing/expressions.
- [ ] Validate exported clips against source animation fixtures.

## Replay reconstruction
- [ ] Decode replay bytes using the source format's decryption/reader path.
- [ ] Reconstruct players, outfits, armour, held items, and entity tracks.
- [ ] Interpolate player/entity motion and animate bones.
- [ ] Reconstruct block edits and animated block meshes.
- [ ] Reconstruct vehicles, mobs, thrown items, attachments, and particles.
- [ ] Reconstruct sounds, shots, hit effects, camera, sky, and first-person view.
- [ ] Export a complete replay scene with timing and audio controls.
- [ ] Compare decoded output against the supplied replay fixtures.

## Terrain and schematics
- [x] Add a browser voxel placement/removal brush and block-type palette.
- [x] Export the generated terrain as GLB.
- [ ] Parse and write the complete schematic format, including chunk data and RLE IDs.
- [ ] Decode block IDs, names, models, panes, textures, lighting, and unknown blocks.
- [ ] Generate chunk meshes and preserve block rotations/variants.
- [ ] Import, paste, clear, edit, and export real Bloxd schematics.
- [ ] Add block search, hotbar, inventory, and procedural terrain tools.

## Texture asset library
- [x] Index every image in the public Bloxdy texture-packs repository (5,527 images across nine collections).
- [x] Add pack/type/search filters, lazy preview, original-image links, and model texture application.
- [ ] Bundle a versioned local mirror after asset license/provenance review.
- [ ] Import original player/mob/cosmetic atlas images and connect catalog slots to the character compositor.
- [ ] Map all 1,034 official shader-doc block texture identifiers to their actual image files and face variants.

## Shaders, lighting, and rendering
- [x] Add browser controls for scene background, fog, sun intensity/elevation, and PNG capture.
- [ ] Port world tint, object fog, underwater detection, and underwater fog.
- [ ] Port water surface waves, caustics, and related shader groups.
- [ ] Port sun position, sky, clouds, time-of-day animation, and lighting updates.
- [ ] Add visual comparison tests for browser rendering.

## Compatibility and quality
- [ ] Validate model, texture, animation, replay, and schematic outputs against original test fixtures.
- [ ] Add browser tests for file parsing and export round trips.
- [ ] Verify the full workflow on iPhone/iPad and desktop.
- [ ] Avoid Blender/Python runtime dependencies in production.

## Current status
The GitHub app now includes the existing 3D model workspace plus a searchable upstream texture library, browser-native rig/pose timeline, voxel terrain brush, and world controls. This is meaningful partial parity, not a completed replacement for the Blender add-on. The original binary ZIP is still not in the repository; see inspiration/README.md.


## Browser engine and Blender parity

- [x] Replace the generated placeholder character with the original Bloxd binary player rig.
- [ ] Complete Blender-style workspace parity (Outliner, Properties, transform tools, timeline, asset browser, edit/pose modes).
- [x] Add an experimental Blender 5.2 WebAssembly/WebGPU workspace embedding the independent hosted build, with COOP/COEP headers and a direct-launch fallback.
- [ ] Bundle and self-host a reproducible Blender WebAssembly release instead of relying on the external hosted build.
- [ ] Verify Blender boot on physical WebGPU hardware; CI can verify iframe loading and cross-origin isolation but has no hardware GPU.
- [ ] Do not describe the focused Three.js editor as a complete Blender port until the real Blender application and its deferred subsystems are integrated and tested.

## Original Bloxd Studio integration

- [x] Inspect the supplied `bloxd-studio.zip` and identify the exact built RolyPolyLabs studio entry bundle and interface.
- [x] Add a dedicated `/animate.html` workspace with a responsive wrapper, full-screen/pointer-lock permissions and a separate-tab fallback.
- [ ] Self-host the complete original studio build and all 2,577 assets inside this repository.
- [ ] Replace the external iframe with a same-origin, locally served original animator once the complete asset tree can be imported and tested.
- [ ] Validate player/mob editing, timeline/keyframe operations, block placement, recording and exports against the supplied archive on desktop and mobile.

The new workspace intentionally embeds the public upstream app rather than claiming a local port. This preserves the complete original animator experience while the self-hosted migration remains unfinished.
