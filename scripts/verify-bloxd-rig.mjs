import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'bloxd');
const rigBuffer = fs.readFileSync(path.join(root, 'rig.bin'));
const headerLength = rigBuffer.readUInt32LE(0);
assert(headerLength > 0 && headerLength < rigBuffer.length - 4, 'rig.bin header length is invalid');
const header = JSON.parse(rigBuffer.subarray(4, 4 + headerLength).toString('utf8'));
const boneNames = ['Root', 'Torso', 'Head', 'UpperArm.L', 'LowerArm.L', 'UpperArm.R', 'LowerArm.R', 'UpperLeg.L', 'LowerLeg.L', 'UpperLeg.R', 'LowerLeg.R'];
assert.deepEqual(header.bones, boneNames, 'Bloxd skeleton bone hierarchy has changed');
assert(header.meshes?.body?.[1] > 0, 'Original body mesh is missing');
assert(header.meshes?.['armour Chestplate']?.[1] > 0, 'Original chestplate geometry is missing');
for (const [name, [offset, bytes, type]] of Object.entries(header.refs || {})) {
  assert(['Float32Array', 'Uint8Array', 'Uint16Array', 'Int16Array'].includes(type), name + ' has unsupported type');
  assert(offset >= 0 && bytes > 0 && 4 + headerLength + offset + bytes <= rigBuffer.length, name + ' data is outside rig.bin');
}
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'data.json'), 'utf8'));
assert(catalog.presets?.bob, 'Default Bob appearance preset is missing');
assert(catalog.items?.skin?.length >= 30, 'Player skin catalog is incomplete');
assert(Object.keys(catalog.clips || {}).length >= 20, 'Source player animation clips are missing');
for (const [category, items] of Object.entries(catalog.items || {})) {
  for (const item of items) {
    for (const attachment of item[3] || []) {
      const texture = attachment[3];
      if (texture) assert(fs.existsSync(path.join(root, 'attach', texture + '.png')), 'Missing cosmetic texture: ' + texture);
    }
  }
}
assert(fs.existsSync(path.join(root, 'skins.png')), 'Player atlas missing');
assert(fs.existsSync(path.join(root, 'armour.png')), 'Armour atlas missing');
console.log('Bloxd rig verified:', header.bones.length, 'bones,', Object.keys(header.meshes).length, 'mesh parts,', Object.keys(catalog.clips).length, 'clips,', fs.readdirSync(path.join(root, 'attach')).length, 'attachment textures.');

const blenderPage = fs.readFileSync(path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'blender.html'), 'utf8');
assert(blenderPage.includes('https://blender.gessa.ai/'), 'Hosted Blender workspace URL is missing');
assert(blenderPage.includes('cross-origin-isolated; webgpu'), 'Blender iframe permissions are missing');
const vercel = JSON.parse(fs.readFileSync(path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'vercel.json'), 'utf8'));
const blenderHeaders = vercel.headers?.find(entry => entry.source === '/blender.html')?.headers || [];
assert(blenderHeaders.some(header => header.key === 'Cross-Origin-Opener-Policy' && header.value === 'same-origin'), 'Blender COOP header is missing');
assert(blenderHeaders.some(header => header.key === 'Cross-Origin-Embedder-Policy' && header.value === 'require-corp'), 'Blender COEP header is missing');
console.log('Blender Web workspace verified: hosted build, iframe permissions, COOP and COEP headers.');

const animatePage = fs.readFileSync(path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'animate.html'), 'utf8');
assert(animatePage.includes('https://rolypolylabs.github.io/bloxd-studio/'), 'Original Bloxd Animator URL is missing');
assert(animatePage.includes('allowfullscreen'), 'Original animator fullscreen permission is missing');
const indexPage = fs.readFileSync(path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'index.html'), 'utf8');
assert(indexPage.includes('href="./animate.html"'), 'Full Animator navigation link is missing');
console.log('Original Bloxd Animator verified: public source URL, fullscreen support, and workspace navigation.');
