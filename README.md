# Bloxd Studio

A browser-based 3D creation workspace intended to replace the Blender-dependent parts of the supplied Bloxd toolset. The project is static and does not require Blender or Python at runtime.

## Run / deploy

Deploy the repository root to Vercel, GitHub Pages, or Cloudflare Pages. Three.js and JSZip are loaded from public CDNs, so first load requires an internet connection.

## Implemented in the current repository

- Three.js viewport with orbit, zoom, pan, grid, axes, wireframe, and screenshot.
- GLB/GLTF import and GLB export.
- Mesh hierarchy, mesh/material/animation counts, embedded animation playback.
- Position, rotation, scale, texture, and material color controls.
- Searchable texture library indexed from the public Bloxdy texture-pack repository: 5,527 images across nine pack collections, including block textures and skybox faces. Images are lazy-loaded from the upstream repository; they are not copied into this repository.
- Browser-session asset list and project manifest export/import.
- JSON replay inspection and ZIP replay JSON extraction.
- Bloxd schematic header and chunk metadata inspection (not full block decoding).
- Actual Bloxd player model and reconstructed player variant loaded from the exact hashed static-media paths listed in the supplied archive's asset map.
- Armour fitting workspace: attach helmet, chestplate, shoulder guard, greaves, boots and shields to named rig anchors; adjust offsets, rotation, scale and material; export the equipped GLB.
- Expression-driven animation workspace: safe math-expression parser for time-based joint channels, live preview, configurable duration/sample rate and baked animated GLB export.
- Replay scene builder for JSON replay exports: reconstructs player actors, interpolated movement trails, block placement/removal markers, timeline playback and GLB scene export.
- Built-in Asset Browser prepopulated with the original player models, player atlas, and mob model/atlas pairs from the supplied asset map.
- Keyframe capture, timeline scrubbing, playback, and animated GLB export for the generated rig.
- Voxel terrain brush with place/erase, block types, and GLB export.
- World background, fog, sun intensity/elevation, and viewport PNG export.
- Responsive interface; the 3D tools are designed to remain usable on mobile.

## Important limits

This is not yet full parity with every Blender operator in the source archive. The Player Rig workspace loads the original Bloxd player model hierarchy rather than generating a cube character. Remaining limitations: this is not a full Blender replacement. The supplied model includes named pivot/mesh nodes and integrated armour meshes, but it does not expose glTF skin-weight painting data; a full cosmetic attachment editor and garment skin-weight transfer are not yet implemented. Expression animation supports the documented math functions and the seven named starter-rig joints; imported rigs need matching bone names to receive channels. Replay reconstruction currently accepts JSON replay exports and heuristically recognizes common player-position and block-event structures; native binary replay decoding and every Bloxd event subtype are not yet covered. Complete schematic RLE/block decoding and editing, terrain lighting/chunk meshing, and Bloxd shader-node equivalents also remain incomplete.

The model and atlas are fetched from Bloxd's hashed static-media URLs recorded in the supplied archive, so access depends on Bloxd's CDN and browser cross-origin policy. Test against those source fixtures before treating asset loading as fully verified. See [SOURCE-FEATURE-AUDIT.md](SOURCE-FEATURE-AUDIT.md) for the inspected asset and source inventory, feature candidates, and archive limitations.

## Source archive

The original upload is Bloxd To Blender.zip (48,500,545 bytes). The two required split parts are not currently present in the repository or the available Library files, so the full original Blender add-on source has not been restored. See inspiration/README.md and SOURCE-FEATURE-AUDIT.md. The available web-port archive contains selected parsers, asset catalogs, images, models and sounds, but it is not the full original add-on.
