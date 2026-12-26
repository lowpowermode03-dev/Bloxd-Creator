# Bloxd Studio

A browser-based 3D creation workspace intended to replace the Blender-dependent parts of the supplied Bloxd toolset. The project is static and does not require Blender or Python at runtime.

## Run / deploy

Deploy the repository root to Vercel, GitHub Pages, or Cloudflare Pages. Three.js and JSZip are loaded from public CDNs, so first load requires an internet connection.

## Implemented in the current repository

- Three.js viewport with orbit, zoom, pan, grid, axes, wireframe, and screenshot.
- GLB/GLTF import and GLB export.
- Mesh hierarchy, mesh/material/animation counts, embedded animation playback.
- Position, rotation, scale, texture, and material color controls.
- Browser-session asset list and project manifest export/import.
- JSON replay inspection and ZIP replay JSON extraction.
- Bloxd schematic header and chunk metadata inspection (not full block decoding).
- Generated humanoid rig with named joints and editable joint rotations.
- Basic skin/clothing colors and simple held-item attachment presets.
- Keyframe capture, timeline scrubbing, playback, and animated GLB export for the generated rig.
- Voxel terrain brush with place/erase, block types, and GLB export.
- World background, fog, sun intensity/elevation, and viewport PNG export.
- Responsive interface; the 3D tools are designed to remain usable on mobile.

## Important limits

This is not yet full parity with every Blender operator in the source archive. The humanoid is a generated starter rig, not the original full player-family rig. Cosmetics, atlas-based skin composition, armour sets, legacy rigs, NPC outfit catalogs, grip/aim/look-at editing, mob animation expression sampling, nametags, complete replay scene reconstruction, complete schematic RLE/block decoding and editing, terrain lighting/chunk meshing, and Bloxd shader-node equivalents remain incomplete. The replay page currently inspects decoded data; it does not yet reconstruct every recording as an animated 3D scene.

The app must not label a feature complete until its browser implementation has been tested against source fixtures.

## Source archive

The original upload is Bloxd To Blender.zip (48,500,545 bytes). The requested repository destination is inspiration/Bloxd To Blender.zip; see inspiration/README.md. The archive itself has not yet been transferred into GitHub because the connected GitHub file operations accept UTF-8 text files, not direct local binary file paths.
