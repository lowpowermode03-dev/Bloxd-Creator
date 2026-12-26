# Bloxd Studio

A browser-based 3D creation workspace. No Blender or Python installation is required.

## Run / deploy
This is a static site. Deploy the repository root to Vercel, GitHub Pages, or Cloudflare Pages. Three.js and JSZip load from public CDNs, so the first load requires internet access.

## Current browser features
- Three.js viewport with orbit, zoom, pan, grid, axes, wireframe, and screenshot.
- GLB/GLTF import and GLB export.
- Mesh hierarchy and mesh/material/animation counts.
- Embedded GLTF animation playback.
- Position, rotation, and scale controls.
- Texture and base-color application.
- Browser-session asset library with search.
- Project manifest save/open.
- JSON replay inspection and ZIP replay JSON extraction.
- Bloxd schematic header and chunk metadata inspection.
- Responsive layout for mobile.

## Porting status
This is an initial browser-native foundation, not full Blender feature parity. Remaining work includes complete player/mob rig generation, pose and keyframe editing, cosmetic/armour composition, terrain voxel editing and meshing, shader authoring, replay-to-3D reconstruction, full schematic block decoding/editing, and parity tests against original outputs. Each Blender Python operator must be mapped to a browser-native implementation rather than attempting to run Blender in the browser.

## Original source
The requested destination is `inspiration/Bloxd To Blender.zip`. See `inspiration/README.md` for the current archive transfer limitation.
