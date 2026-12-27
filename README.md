# Bloxd Studio

A browser-based 3D creation workspace intended to replace the Blender-dependent parts of the supplied Bloxd toolset. The project is static and does not require Blender or Python at runtime.

## Run / deploy

Deploy the repository root to Vercel, GitHub Pages, or Cloudflare Pages. Three.js and JSZip are loaded from public CDNs, so first load requires an internet connection.

## Implemented in the current repository

- **Full Animator workspace** at `/animate.html`, embedding the public RolyPolyLabs Bloxd Studio build. The supplied `bloxd-studio.zip` was inspected and its `studio/index.html` references the same built entry bundle used by the public project. The animator provides its own scene viewport, Outliner, Properties, timeline, pose/keyframe workflow, player and mob authoring, held items, block placement, shortcuts and recording/export surfaces. It is an external hosted application: this repository currently embeds it rather than self-hosting its 2,577-file, 46.4 MB extracted build. Use the separate-tab fallback if the upstream host disallows framing, and keep local exports of important work.

- Experimental **Blender 5.2 Web** workspace at `/blender.html`. It embeds the independent `gessa-ai/blender-web` WebAssembly/WebGPU build and offers a direct-launch fallback. This is a hosted third-party build, not a bundled or self-hosted Blender runtime; it requires desktop Chrome/Edge with hardware WebGPU.

- Three.js viewport with orbit, zoom, pan, grid, axes, wireframe, and screenshot.
- GLB/GLTF import and GLB export.
- Mesh hierarchy, mesh/material/animation counts, embedded animation playback.
- Position, rotation, scale, texture, and material color controls.
- Searchable texture library indexed from the public Bloxdy texture-pack repository: 5,527 images across nine pack collections, including block textures and skybox faces. Images are lazy-loaded from the upstream repository; they are not copied into this repository.
- Browser-session asset list and project manifest export/import.
- JSON replay inspection and ZIP replay JSON extraction.
- Bloxd schematic header and chunk metadata inspection (not full block decoding).
- Original Bloxd player rig decoded from the source `rig.bin`: the real 11-bone hierarchy, skinned body geometry, local 2048×2048 player atlas, original cosmetic catalog, five named starter presets, source armour meshes, and bundled attachment textures.
- Original source character animation clips loaded from the Bloxd Studio animation catalog, including walk, run, crouch, attack, and emote clips.
- Armour fitting workspace: attach helmet, chestplate, shoulder guard, greaves, boots and shields to named rig anchors; adjust offsets, rotation, scale and material; export the equipped GLB.
- Expression-driven animation workspace: safe math-expression parser for time-based joint channels, live preview, configurable duration/sample rate and baked animated GLB export.
- Replay scene builder for JSON replay exports: reconstructs player actors, interpolated movement trails, block placement/removal markers, timeline playback and GLB scene export.
- Built-in Asset Browser prepopulated with the original player models, player atlas, and mob model/atlas pairs from the supplied asset map.
- Original Bloxd character editor uses the binary rig and skin-weight channels rather than a generated primitive character; cosmetic attachments are skinned against the same skeleton.
- Keyframe capture, timeline scrubbing, playback, and animated GLB export for the generated rig.
- Voxel terrain brush with place/erase, block types, and GLB export.
- World background, fog, sun intensity/elevation, and viewport PNG export.
- Responsive interface; the 3D tools are designed to remain usable on mobile.

## Important limits

This is not yet full parity with every Blender operator in the source archive. The Player Rig workspace decodes the original Bloxd `rig.bin` into a real `SkinnedMesh` and 11-bone hierarchy; the binary source currently assigns one primary bone per vertex, so interactive multi-influence weight painting is not exposed. The player atlas and source catalog are local. The Bloxd Creator Three.js editor is not a complete Blender port. The separate Blender 5.2 Web page loads an externally hosted build rather than compiling and shipping Blender inside this repository. That independent build currently uses a Workbench viewport and does not yet provide EEVEE, physics/IK, fluids, video/audio, FBX or Alembic; Cycles GPU rendering is out of scope. Its actual boot has not been verified on this repository's CI hardware, which lacks the hardware WebGPU device it requires. Expression animation supports the documented math functions and the seven named starter-rig joints; imported rigs need matching bone names to receive channels. Replay reconstruction currently accepts JSON replay exports and heuristically recognizes common player-position and block-event structures; native binary replay decoding and every Bloxd event subtype are not yet covered. Complete schematic RLE/block decoding and editing, terrain lighting/chunk meshing, and Bloxd shader-node equivalents also remain incomplete.

The main player rig, atlas, armour atlas, catalog and cosmetic attachment images are bundled under `assets/bloxd/`, so the default character editor does not depend on Bloxd CDN access. Test against those source fixtures before treating asset loading as fully verified. The binary rig decoder and catalog format were independently implemented from the public [RolyPolyLabs/bloxd-studio](https://github.com/RolyPolyLabs/bloxd-studio) browser studio and its published Bloxd assets. The optional Blender page uses the external [gessa-ai/blender-web](https://github.com/gessa-ai/blender-web) project; it is not affiliated with the Blender Foundation or part of this repository's source tree. See [SOURCE-FEATURE-AUDIT.md](SOURCE-FEATURE-AUDIT.md) for the inspected asset and source inventory, feature candidates, and archive limitations.

## Source archive

The original upload is Bloxd To Blender.zip (48,500,545 bytes). The two required split parts are not currently present in the repository or the available Library files, so the full original Blender add-on source has not been restored. See inspiration/README.md and SOURCE-FEATURE-AUDIT.md. The available web-port archive contains selected parsers, asset catalogs, images, models and sounds, but it is not the full original add-on.
