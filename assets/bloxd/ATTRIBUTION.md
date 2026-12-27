# Original Bloxd rig assets

The browser rig layout and asset data were identified from the public [RolyPolyLabs/bloxd-studio](https://github.com/RolyPolyLabs/bloxd-studio) project. Its built site includes the compact `rig.bin` format, `data.json` character catalog, `skins.png`, `armour.png`, and `attach/*.png` textures.

The local `skins.png`, `armour.png`, and attachment PNGs were matched against the supplied Bloxd Studio Web Port ZIP; the binary rig and character catalog were taken from that same public Bloxd Studio asset set. This repository implements its own browser decoder and Three.js rig construction instead of copying the upstream minified application bundle.

The upstream repository README states that Bloxd textures, models, and sounds belong to their makers. Bloxd Creator is an independent community project and is not affiliated with or endorsed by Bloxd.io or RolyPolyLabs.
