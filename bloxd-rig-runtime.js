import * as THREE from 'three';

const BONE_LAYOUT = {
  Root: [0, 0, 0],
  Torso: [0, .75, 0, 'Root'],
  Head: [0, .6875, 0, 'Torso'],
  'UpperArm.L': [.3125, .5625, 0, 'Torso'],
  'LowerArm.L': [0, -.32, 0, 'UpperArm.L'],
  'UpperArm.R': [-.3125, .5625, 0, 'Torso'],
  'LowerArm.R': [0, -.32, 0, 'UpperArm.R'],
  'UpperLeg.L': [.125, .75, 0, 'Root'],
  'LowerLeg.L': [0, -.375, 0, 'UpperLeg.L'],
  'UpperLeg.R': [-.125, .75, 0, 'Root'],
  'LowerLeg.R': [0, -.375, 0, 'UpperLeg.R']
};

const ARMOUR_INDEX = Object.fromEntries([
  'Wood', 'Iron', 'Gold', 'Diamond', 'Fur', 'Military', 'Amethite',
  'Magmasteel', 'Rubellite', 'Serpentite', 'Cursemetal', 'Kingly Amethite',
  'Kingly Diamond', 'Sanguine', 'Spectral', 'Geo', 'Astral', 'Voltplate',
  'Nova', 'Jetpack', 'Nova Jetpack'
].map((name, index) => [name, index]));

const ARMOUR_SLOT_MESH = {
  Helmet: 'armour Helmet',
  Chestplate: 'armour Chestplate',
  Gauntlets: 'armour Gauntlets',
  Leggings: 'armour Leggings',
  Boots: 'armour Boots'
};

async function fetchChecked(url, type) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not load Bloxd ' + type + ' (' + response.status + '): ' + url);
  return type === 'binary' ? response.arrayBuffer() : type === 'json' ? response.json() : createImageBitmap(await response.blob());
}

function decodeRig(buffer) {
  const view = new DataView(buffer);
  const headerLength = view.getUint32(0, true);
  if (headerLength <= 0 || headerLength > buffer.byteLength - 4) throw new Error('Invalid Bloxd rig header.');
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headerLength)));
  const baseOffset = 4 + headerLength;
  const arrays = {};
  const types = { Float32Array, Uint8Array, Uint16Array, Int16Array };
  for (const [name, [offset, byteLength, typeName]] of Object.entries(header.refs || {})) {
    const Type = types[typeName];
    if (!Type || offset < 0 || byteLength < 0 || baseOffset + offset + byteLength > buffer.byteLength) {
      throw new Error('Invalid Bloxd rig array: ' + name);
    }
    if (byteLength % Type.BYTES_PER_ELEMENT) throw new Error('Misaligned Bloxd rig array: ' + name);
    arrays[name] = new Type(buffer, baseOffset + offset, byteLength / Type.BYTES_PER_ELEMENT);
  }
  for (const key of ['pos', 'uv', 'bone']) if (!arrays[key]) throw new Error('Bloxd rig is missing ' + key + ' data.');
  return { ...header, ...arrays };
}

function makeRigGeometry(data, meshName) {
  const part = data.meshes[meshName];
  if (!part) return null;
  const [firstVertex, vertexCount] = part;
  const position = data.pos.subarray(firstVertex * 3, (firstVertex + vertexCount) * 3);
  const uv = data.uv.subarray(firstVertex * 2, (firstVertex + vertexCount) * 2);
  const bone = data.bone.subarray(firstVertex, firstVertex + vertexCount);
  const skinIndex = new Uint8Array(vertexCount * 4);
  const skinWeight = new Float32Array(vertexCount * 4);
  for (let i = 0; i < vertexCount; i++) {
    skinIndex[i * 4] = bone[i];
    skinWeight[i * 4] = 1;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position.slice(), 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv.slice(), 2));
  geometry.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndex, 4));
  geometry.setAttribute('skinWeight', new THREE.BufferAttribute(skinWeight, 4));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

function textureFromCanvas(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.flipY = false;
  texture.needsUpdate = true;
  return texture;
}

function findCatalogItem(data, category, id) {
  return data.items?.[category]?.find(item => item[0] === id) || null;
}

function sampleChannel(keys, time) {
  if (!keys?.length) return null;
  if (time <= keys[0][0]) return keys[0][2];
  for (let i = 0; i + 1 < keys.length; i++) {
    const a = keys[i], b = keys[i + 1];
    if (time > b[0]) continue;
    if (b[1] === 4 || b[0] === a[0]) return a[2];
    let t = (time - a[0]) / (b[0] - a[0]);
    if (b[1] === 2) t = t * t * (3 - 2 * t);
    const end = b[3] || b[2];
    return [0, 1, 2].map(axis => a[2][axis] + (end[axis] - a[2][axis]) * t);
  }
  return keys[keys.length - 1][2];
}

function buildAnimationClips(data, rest) {
  const clips = [];
  const clipById = {};
  for (const [id, definition] of Object.entries(data.clips || {})) {
    const tracks = [];
    for (const [boneName, channels] of Object.entries(definition.bones || {})) {
      const base = rest[boneName];
      if (!base) continue;
      for (const [channel, property] of [['pos', 'position'], ['rot', 'quaternion']]) {
        const keys = channels[channel];
        if (!keys?.length) continue;
        const times = [...new Set([0, definition.length, ...keys.map(key => key[0])])].sort((a, b) => a - b);
        if (times.length < 2) times.push(definition.length || .001);
        if (channel === 'pos') {
          const values = [];
          for (const time of times) {
            const value = sampleChannel(keys, time) || [0, 0, 0];
            values.push(base[0] + value[0] / 16, base[1] + value[1] / 16, base[2] + value[2] / 16);
          }
          tracks.push(new THREE.VectorKeyframeTrack(boneName + '.position', times, values));
        } else {
          const values = [];
          for (const time of times) {
            const value = sampleChannel(keys, time) || [0, 0, 0];
            const euler = new THREE.Euler(
              THREE.MathUtils.degToRad(value[0]),
              THREE.MathUtils.degToRad(value[1]),
              THREE.MathUtils.degToRad(value[2]),
              'XYZ'
            );
            const q = new THREE.Quaternion().setFromEuler(euler);
            values.push(q.x, q.y, q.z, q.w);
          }
          tracks.push(new THREE.QuaternionKeyframeTrack(boneName + '.quaternion', times, values));
        }
      }
    }
    if (!tracks.length) continue;
    const clip = new THREE.AnimationClip(definition.name || id, definition.length || 1, tracks);
    clip.userData = { bloxdId: id, loop: !!definition.loop, emote: !!definition.emote };
    clips.push(clip);
    clipById[id] = clip;
  }
  return { clips, clipById };
}

export async function createBloxdPlayerRig(options = {}) {
  const base = options.baseUrl || './assets/bloxd/';
  const assetUrl = path => new URL(path, new URL(base, document.baseURI)).href;
  const [rigBuffer, catalog, skinImage, armourImage] = await Promise.all([
    fetchChecked(assetUrl('rig.bin'), 'binary'),
    fetchChecked(assetUrl('data.json'), 'json'),
    fetchChecked(assetUrl('skins.png'), 'image'),
    fetchChecked(assetUrl('armour.png'), 'image')
  ]);
  const data = decodeRig(rigBuffer);
  const root = new THREE.Group();
  root.name = 'Bloxd Player';
  root.userData.source = 'RolyPolyLabs/bloxd-studio · original Bloxd rig.bin';
  const bones = {};
  const rest = {};
  for (const boneName of data.bones) {
    const layout = BONE_LAYOUT[boneName];
    if (!layout) throw new Error('Unknown Bloxd player bone: ' + boneName);
    const bone = bones[boneName] = new THREE.Bone();
    bone.name = boneName;
    const [x, y, z, parentName] = layout;
    bone.position.set(x, y, z);
    rest[boneName] = [x, y, z];
    if (parentName) {
      if (!bones[parentName]) throw new Error('Bloxd parent bone must precede child: ' + parentName);
      bones[parentName].add(bone);
    } else root.add(bone);
  }
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(data.bones.map(name => bones[name]));
  const geometryCache = new Map();
  const makeGeometry = name => {
    if (!geometryCache.has(name)) geometryCache.set(name, makeRigGeometry(data, name));
    return geometryCache.get(name);
  };
  const bodyGeometry = makeGeometry('body');
  if (!bodyGeometry) throw new Error('The original Bloxd rig has no body mesh.');
  const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .82, metalness: 0 });
  const body = new THREE.SkinnedMesh(bodyGeometry, skinMaterial);
  body.name = 'Bloxd Body · Skinned';
  body.castShadow = true;
  body.receiveShadow = true;
  body.bind(skeleton, new THREE.Matrix4());
  root.add(body);
  const cosmeticGroup = new THREE.Group();
  cosmeticGroup.name = 'Bloxd Cosmetics';
  root.add(cosmeticGroup);
  const armourGroup = new THREE.Group();
  armourGroup.name = 'Bloxd Armour';
  root.add(armourGroup);

  const attachmentImages = new Map();
  const loadAttachmentImage = async name => {
    if (!attachmentImages.has(name)) {
      const promise = fetchChecked(assetUrl('attach/' + name + '.png'), 'image').catch(() => null);
      attachmentImages.set(name, promise);
    }
    return attachmentImages.get(name);
  };

  const createAttachmentTexture = async (name, tint) => {
    const image = await loadAttachmentImage(name);
    if (!image) return null;
    if (!tint) {
      const canvas = document.createElement('canvas');
      canvas.width = image.width; canvas.height = image.height;
      canvas.getContext('2d').drawImage(image, 0, 0);
      return textureFromCanvas(canvas);
    }
    const canvas = document.createElement('canvas');
    canvas.width = image.width; canvas.height = image.height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    context.globalCompositeOperation = 'overlay';
    context.fillStyle = 'rgb(' + tint.join(',') + ')';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.globalCompositeOperation = 'destination-in';
    context.drawImage(image, 0, 0);
    return textureFromCanvas(canvas);
  };

  const composeSkin = appearance => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const context = canvas.getContext('2d');
    context.imageSmoothingEnabled = false;
    for (const category of catalog.order) {
      if (['hat', 'back', 'hands'].includes(category)) continue;
      const item = findCatalogItem(catalog, category, appearance[category]);
      if (!item?.[2]) continue;
      const [tileX, tileY] = item[2];
      if (item[1] === 'npc_parts') continue;
      context.drawImage(skinImage, tileX * 64, tileY * 64, 64, 64, 0, 0, 64, 64);
    }
    return textureFromCanvas(canvas);
  };

  let currentAppearance = { ...(catalog.presets?.bob || {}) };
  let skinTexture = composeSkin(currentAppearance);
  skinMaterial.map = skinTexture;
  skinMaterial.needsUpdate = true;

  const makeSkinnedMesh = (meshName, material, name) => {
    const geometry = makeGeometry(meshName);
    if (!geometry) return null;
    const mesh = new THREE.SkinnedMesh(geometry, material);
    mesh.name = name || meshName;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.bind(skeleton, new THREE.Matrix4());
    return mesh;
  };

  async function setAppearance(nextAppearance = {}) {
    currentAppearance = { ...currentAppearance, ...nextAppearance };
    const nextTexture = composeSkin(currentAppearance);
    const previousTexture = skinMaterial.map;
    skinMaterial.map = nextTexture;
    skinMaterial.needsUpdate = true;
    previousTexture?.dispose?.();
    cosmeticGroup.clear();
    const layers = [];
    for (const category of catalog.order) {
      const item = findCatalogItem(catalog, category, currentAppearance[category]);
      for (const attachment of item?.[3] || []) {
        const [assetName, meshName, , textureName, tint] = attachment;
        const materialMap = await createAttachmentTexture(textureName, tint);
        if (!materialMap) continue;
        const material = new THREE.MeshStandardMaterial({
          map: materialMap,
          transparent: true,
          alphaTest: .015,
          side: THREE.DoubleSide,
          roughness: .8
        });
        const mesh = makeSkinnedMesh(assetName + '|' + meshName, material, category + ' · ' + assetName + ' · ' + meshName);
        if (mesh) layers.push(mesh);
      }
    }
    for (const layer of layers) cosmeticGroup.add(layer);
    root.updateMatrixWorld(true);
    return currentAppearance;
  }

  const armourTextures = new Map();
  const makeArmourTexture = async materialName => {
    const index = ARMOUR_INDEX[materialName];
    if (index === undefined) return null;
    if (!armourTextures.has(materialName)) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 64;
      const context = canvas.getContext('2d');
      context.imageSmoothingEnabled = false;
      context.drawImage(armourImage, index * 64, 0, 64, 64, 0, 0, 64, 64);
      armourTextures.set(materialName, textureFromCanvas(canvas));
    }
    return armourTextures.get(materialName);
  };

  async function setArmour(slot, materialName = 'Iron', visible = true) {
    const meshName = ARMOUR_SLOT_MESH[slot];
    if (!meshName) throw new Error('Unknown Bloxd armour slot: ' + slot);
    const existing = armourGroup.getObjectByName(slot);
    if (!visible) {
      if (existing) {
        armourGroup.remove(existing);
        existing.material?.dispose?.();
      }
      return null;
    }
    const map = await makeArmourTexture(materialName);
    if (!map) throw new Error('Unknown Bloxd armour material: ' + materialName);
    if (existing) {
      existing.material.map = map;
      existing.material.needsUpdate = true;
      existing.userData.materialName = materialName;
      return existing;
    }
    const material = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: .62, metalness: .18 });
    const mesh = makeSkinnedMesh(meshName, material, slot);
    if (!mesh) throw new Error('Bloxd rig has no geometry for armour slot ' + slot);
    mesh.userData.materialName = materialName;
    armourGroup.add(mesh);
    return mesh;
  }

  const { clips, clipById } = buildAnimationClips(catalog, rest);
  const helper = new THREE.SkeletonHelper(root);
  helper.name = 'Bloxd Skeleton Helper';
  helper.visible = false;
  root.add(helper);

  const api = {
    group: root,
    skeleton,
    bones,
    rest,
    data,
    catalog,
    clips,
    clipById,
    body,
    helper,
    get appearance() { return { ...currentAppearance }; },
    setAppearance,
    setArmour,
    fit() {
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      return { box, center: box.getCenter(new THREE.Vector3()), size: box.getSize(new THREE.Vector3()) };
    },
    resetPose() {
      for (const [name, bone] of Object.entries(bones)) {
        const [x, y, z] = rest[name];
        bone.position.set(x, y, z);
        bone.rotation.set(0, 0, 0);
      }
    },
    dispose() {
      skinTexture?.dispose?.();
      for (const texture of armourTextures.values()) texture.dispose();
      for (const geometry of geometryCache.values()) geometry?.dispose?.();
      for (const material of [skinMaterial]) material.dispose();
      for (const child of [cosmeticGroup, armourGroup]) child.traverse(object => {
        if (object.material && object.material !== skinMaterial) object.material.dispose?.();
      });
    }
  };
  await setAppearance(currentAppearance);
  root.updateMatrixWorld(true);
  return api;
}
