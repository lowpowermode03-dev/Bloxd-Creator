import * as THREE from 'three';

const api = window.BloxdStudioAPI;
if (!api) throw new Error('Bloxd Studio core must load before texture-library.js.');

const nav = document.querySelector('header nav');
const main = document.querySelector('main');
const tab = document.createElement('button');
tab.className = 'tab';
tab.textContent = 'Textures';
tab.dataset.textureLibraryTab = 'true';
nav.append(tab);

const page = document.createElement('section');
page.id = 'texture-library';
page.className = 'texture-page';
page.innerHTML = `
  <div class="heading">
    <div>
      <small>UPSTREAM TEXTURE CATALOG</small>
      <h1>Texture library</h1>
      <p>Browse the Bloxd texture packs, preview images, and apply a texture to the active model.</p>
    </div>
    <a class="btn" href="https://github.com/Bloxdy/texture-packs" target="_blank" rel="noopener noreferrer">Open source repository ↗</a>
  </div>
  <div class="texture-summary">
    <div><strong id="tex-total">Loading…</strong><span>images indexed</span></div>
    <div><strong>1,034</strong><span>current block texture IDs in Bloxd shader docs</span></div>
    <div><strong id="tex-packs">—</strong><span>packs / collections</span></div>
  </div>
  <div class="texture-workspace">
    <div class="texture-browser">
      <div class="texture-filters">
        <input id="tex-search" type="search" placeholder="Search names, paths or blocks…" autocomplete="off">
        <select id="tex-pack"><option value="">All packs</option></select>
        <select id="tex-kind">
          <option value="">All image types</option>
          <option value="texture">Textures</option>
          <option value="skybox">Skybox faces</option>
          <option value="image">Other images</option>
        </select>
      </div>
      <div class="texture-result-line">
        <span id="tex-count">Loading texture manifest…</span>
        <span id="tex-source-state">Source: Bloxdy/texture-packs</span>
      </div>
      <div class="texture-grid" id="tex-grid"></div>
      <div class="texture-more-wrap"><button class="btn" id="tex-more" type="button">Load more</button></div>
    </div>
    <aside class="texture-inspector">
      <h3>TEXTURE INSPECTOR</h3>
      <div class="texture-large-preview" id="tex-large-preview"><span>Select an image</span></div>
      <strong id="tex-name">No texture selected</strong>
      <p class="texture-path" id="tex-path"></p>
      <p class="texture-meta" id="tex-meta"></p>
      <button class="btn primary" id="tex-apply" type="button" disabled>Apply to active model</button>
      <a class="btn texture-open-link" id="tex-open" href="#" target="_blank" rel="noopener noreferrer" aria-disabled="true">Open original image</a>
      <p class="texture-status" id="tex-status">Choose an image. Load a GLB/GLTF in the Editor or Player Rig first to apply it.</p>
      <p class="texture-attribution">Images are loaded directly from the public upstream repository. The editor does not mirror or repackage the original files.</p>
    </aside>
  </div>
  <p class="texture-footnote">Pack names, image paths and upstream files are indexed from Bloxdy/texture-packs. The official Block Textures documentation is the reference for game texture identifiers; not every image in a pack is a distinct block texture.</p>
`;
main.append(page);

const style = document.createElement('style');
style.textContent = `
.texture-page{display:none;padding:22px 0}.texture-page.active{display:block}
.texture-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0 18px}
.texture-summary>div{background:#202329;border:1px solid #353b43;border-radius:7px;padding:12px 14px;min-width:0}
.texture-summary strong{display:block;font-size:20px;color:#f1f3f5}.texture-summary span{display:block;color:#969ea8;font-size:11px}
.texture-workspace{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:14px;align-items:start}
.texture-browser,.texture-inspector{background:#202329;border:1px solid #353b43;border-radius:8px;padding:12px;min-width:0}
.texture-filters{display:grid;grid-template-columns:minmax(190px,1fr) minmax(135px,.55fr) minmax(135px,.5fr);gap:8px}
.texture-filters input,.texture-filters select{min-width:0;width:100%;background:#171a1e;border:1px solid #414851;color:#e8eaed;border-radius:5px;padding:9px}
.texture-result-line{display:flex;justify-content:space-between;gap:10px;color:#9ba4ad;font-size:11px;margin:12px 2px}
.texture-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}
.texture-card{background:#171b20;border:1px solid #353b43;border-radius:6px;padding:7px;min-width:0;cursor:pointer;color:#e8eaed;text-align:left}
.texture-card.selected{border-color:#d6dbe1;box-shadow:0 0 0 1px #d6dbe1}
.texture-thumb{height:100px;display:flex;align-items:center;justify-content:center;background:repeating-conic-gradient(#242a30 0% 25%,#1b2026 0% 50%) 50%/16px 16px;border-radius:4px;overflow:hidden}
.texture-thumb img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
.texture-title{display:block;font-size:11px;font-weight:650;overflow-wrap:anywhere;margin-top:7px}
.texture-subtitle{display:block;font-size:10px;color:#909aa4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
.texture-more-wrap{display:flex;justify-content:center;padding:14px 0 4px}
.texture-inspector{position:sticky;top:76px;display:flex;flex-direction:column;gap:9px}
.texture-inspector h3{font-size:10px;letter-spacing:1.2px;color:#aeb5bd;margin:0 0 3px}
.texture-large-preview{height:190px;display:flex;align-items:center;justify-content:center;background:repeating-conic-gradient(#242a30 0% 25%,#1b2026 0% 50%) 50%/20px 20px;border-radius:5px;overflow:hidden;color:#808a94;font-size:12px}
.texture-large-preview img{max-width:100%;max-height:100%;object-fit:contain;image-rendering:pixelated}
.texture-path,.texture-meta,.texture-status,.texture-attribution,.texture-footnote{font-size:11px;color:#969ea8;overflow-wrap:anywhere;margin:0;line-height:1.5}
.texture-open-link{display:flex;text-decoration:none}
.texture-inspector button:disabled{opacity:.45;cursor:not-allowed}
.texture-attribution{border-top:1px solid #353b43;padding-top:9px}
.texture-footnote{margin-top:12px}
@media(max-width:900px){.texture-workspace{grid-template-columns:minmax(0,1fr) 220px}.texture-grid{grid-template-columns:repeat(auto-fill,minmax(100px,1fr))}}
@media(max-width:650px){.texture-summary{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.texture-summary>div{padding:9px}.texture-summary strong{font-size:16px}.texture-summary span{font-size:10px}.texture-workspace{display:flex;flex-direction:column}.texture-inspector{position:static;width:100%;order:-1}.texture-filters{grid-template-columns:1fr 1fr}.texture-filters input{grid-column:1/-1}.texture-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.texture-thumb{height:125px}.texture-result-line{flex-direction:column;gap:2px}}
`;
document.head.append(style);

let manifest = null;
let filtered = [];
let visible = 72;
let selected = null;
let busy = false;

const $ = id => document.getElementById(id);
const search = $('tex-search');
const packSelect = $('tex-pack');
const kindSelect = $('tex-kind');
const grid = $('tex-grid');

function rawUrl(path) {
  return 'https://raw.githubusercontent.com/Bloxdy/texture-packs/main/' +
    path.split('/').map(encodeURIComponent).join('/');
}
function labelFor(value) {
  return value.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ');
}
function showPage() {
  document.querySelectorAll('.page,.studio-lab-page,.ax-page,.texture-page').forEach(x => x.classList.remove('active'));
  document.querySelectorAll('header nav .tab').forEach(x => x.classList.toggle('active', x === tab));
  page.classList.add('active');
}
tab.addEventListener('click', showPage);
nav.querySelectorAll('.tab').forEach(other => {
  if (other !== tab) other.addEventListener('click', () => page.classList.remove('active'));
});

function selectItem(item, card) {
  selected = item;
  grid.querySelectorAll('.texture-card').forEach(x => x.classList.toggle('selected', x === card));
  $('tex-name').textContent = item.name;
  $('tex-path').textContent = item.path;
  $('tex-meta').textContent = labelFor(item.pack) + ' · ' + labelFor(item.kind) +
    ' · ' + (item.size ? (item.size / 1024).toFixed(1) + ' KB' : 'size unavailable');
  const holder = $('tex-large-preview');
  holder.replaceChildren();
  const img = document.createElement('img');
  img.alt = item.name;
  img.src = rawUrl(item.path);
  img.onerror = () => { holder.textContent = 'Preview unavailable from upstream'; };
  holder.append(img);
  $('tex-open').href = rawUrl(item.path);
  $('tex-open').setAttribute('aria-disabled', 'false');
  $('tex-apply').disabled = false;
  $('tex-status').textContent = 'Selected. Apply it to the active 3D model, or open the original image.';
}

function makeCard(item) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'texture-card';
  card.setAttribute('aria-label', 'Select ' + item.name);
  const preview = document.createElement('span');
  preview.className = 'texture-thumb';
  const img = document.createElement('img');
  img.loading = 'lazy';
  img.decoding = 'async';
  img.alt = '';
  img.src = rawUrl(item.path);
  img.onerror = () => { preview.textContent = 'Preview unavailable'; };
  preview.append(img);
  const title = document.createElement('span');
  title.className = 'texture-title';
  title.textContent = item.name;
  const subtitle = document.createElement('span');
  subtitle.className = 'texture-subtitle';
  subtitle.textContent = labelFor(item.pack) + ' · ' + labelFor(item.kind);
  card.append(preview, title, subtitle);
  card.addEventListener('click', () => selectItem(item, card));
  return card;
}

function applyFilters() {
  if (!manifest) return;
  const q = search.value.trim().toLowerCase();
  const pack = packSelect.value;
  const kind = kindSelect.value;
  filtered = manifest.items.filter(item => {
    if (pack && item.pack !== pack) return false;
    if (kind && item.kind !== kind) return false;
    if (!q) return true;
    return (item.name + ' ' + item.path + ' ' + item.pack).toLowerCase().includes(q);
  }).sort((a,b) => a.path.localeCompare(b.path));
  visible = 72;
  render();
}

function render() {
  grid.replaceChildren();
  const slice = filtered.slice(0, visible);
  const fragment = document.createDocumentFragment();
  for (const item of slice) {
    const card = makeCard(item);
    if (selected && selected.path === item.path) card.classList.add('selected');
    fragment.append(card);
  }
  grid.append(fragment);
  $('tex-count').textContent = 'Showing ' + slice.length.toLocaleString() + ' of ' +
    filtered.length.toLocaleString() + ' matching images · ' + manifest.imageCount.toLocaleString() + ' total';
  $('tex-more').hidden = visible >= filtered.length;
  $('tex-more').textContent = 'Load next 72';
}

$('tex-more').addEventListener('click', () => { visible += 72; render(); });
search.addEventListener('input', applyFilters);
packSelect.addEventListener('change', applyFilters);
kindSelect.addEventListener('change', applyFilters);

$('tex-apply').addEventListener('click', () => {
  if (!selected) return;
  if (!api.root) {
    $('tex-status').textContent = 'No active model. Import a GLB/GLTF or create a player rig first.';
    return;
  }
  if (busy) return;
  busy = true;
  $('tex-status').textContent = 'Loading image from upstream…';
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  loader.load(rawUrl(selected.path), texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.needsUpdate = true;
    let meshes = 0;
    api.root.traverse(obj => {
      if (!obj.isMesh) return;
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const material of materials) {
        material.map = texture;
        if (material.color) material.color.set(0xffffff);
        material.needsUpdate = true;
      }
      meshes++;
    });
    busy = false;
    $('tex-status').textContent = meshes ?
      'Applied to ' + meshes + ' meshes. Texture UVs determine how it appears on each surface.' :
      'The active model has no mesh objects.';
  }, undefined, error => {
    busy = false;
    $('tex-status').textContent = 'Could not load texture. The upstream asset may have moved or denied cross-origin use.';
    console.error('Texture apply failed', error);
  });
});

async function init() {
  $('tex-source-state').textContent = 'Loading upstream manifest…';
  try {
    const response = await fetch('./textures-manifest.json', {cache:'no-cache'});
    if (!response.ok) throw new Error('Manifest request failed: ' + response.status);
    manifest = await response.json();
    $('tex-total').textContent = manifest.imageCount.toLocaleString();
    const packs = Object.keys(manifest.packCounts).sort((a,b) => a.localeCompare(b));
    $('tex-packs').textContent = packs.length;
    for (const pack of packs) {
      const option = document.createElement('option');
      option.value = pack;
      option.textContent = labelFor(pack) + ' (' + manifest.packCounts[pack].toLocaleString() + ')';
      packSelect.append(option);
    }
    $('tex-source-state').textContent = 'Loaded from Bloxdy/texture-packs';
    applyFilters();
  } catch (error) {
    $('tex-count').textContent = error.message;
    $('tex-source-state').textContent = 'Texture manifest unavailable';
    $('tex-status').textContent = 'Could not load textures-manifest.json. Check the deployment includes this file.';
    console.error('Texture catalog failed', error);
  }
}
init();

window.BloxdTextureLibrary = {
  get manifest(){ return manifest; },
  get selected(){ return selected; },
  applySelected(){ $('tex-apply').click(); }
};
