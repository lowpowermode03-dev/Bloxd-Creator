# Original Blender add-on source

The original archive is split into two binary chunks because the source ZIP is too large to transfer as one repository file.

Upload these exact files into this `inspiration/` directory:

- `Bloxd-To-Blender.zip.part1`
- `Bloxd-To-Blender.zip.part2`

Then open **Actions → Restore Blender source archive → Run workflow**. The workflow concatenates the two parts in order, validates the ZIP CRCs, safely extracts the original directory structure into `source/blender-addon/`, creates `source/BLENDER-ADDON-INVENTORY.txt`, commits the restored source, and uploads the reconstructed ZIP as a workflow artifact.

Expected reconstructed archive:
- Size: `48,500,545` bytes
- Entries: `4,741`
- SHA-256: `73d52dd43cddf4549a7c1613b4f20788cd0f274854f8f227e33ca8ba740c8fe2`

Part checksums:
- part1: `be2dc07dc5a1048d4edbd45fbadf1f20b5fdc945386198c2ae88efb2985ffe27`
- part2: `9e067a7d1ee21c2b5de72db4040963656bec1eee9609ae4a3c998b24524e7fb7`

The ZIP was reassembled locally and passed `zipfile.testzip()` with all 4,741 entries. The workflow still needs the two part files uploaded to the repository before it can run.
