import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {BLOXD_ASSETS} from './bloxd-player-assets.js';
const $=id=>document.getElementById(id),host=$('rigCanvas');
if(host){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x202124);
 const camera=new THREE.PerspectiveCamera(40,1,.1,5000);camera.position.set(3,2.2,4);
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,1,0);
 scene.add(new THREE.HemisphereLight(0xffffff,0x59616a,2));const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(4,7,5);scene.add(key);scene.add(new THREE.GridHelper(8,16,0x555d66,0x30363d));
 const loader=new GLTFLoader();let rig=null,clips=[],atlas=null,nodes={},armour=[];
 const status=s=>{if($('rigStatus'))$('rigStatus').textContent=s};
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(w&&h){camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}};new ResizeObserver(resize).observe(host);resize();
 let previous=0;renderer.setAnimationLoop(now=>{const dt=previous?Math.min((now-previous)/1000,.05):0;previous=now;controls.update();renderer.render(scene,camera)});
 function frame(){if(!rig)return;const box=new THREE.Box3().setFromObject(rig),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),span=Math.max(size.x,size.y,size.z,1);controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(span*1.6,span*1.1,span*2));camera.near=span/1000;camera.far=span*100;camera.updateProjectionMatrix()}
 function indexNodes(){nodes={};armour=[];rig.traverse(o=>{nodes[o.name]=o;if(o.name.includes('|Armour'))armour.push(o)})}
 function setArmour(patterns,visible){for(const m of armour)if(patterns.some(p=>p.test(m.name)))m.visible=visible}
 async function loadVariant(variant){const asset=variant==='reconstructed'?BLOXD_ASSETS.reconstructed:BLOXD_ASSETS.player;status('Loading original Bloxd player model…');if(rig){scene.remove(rig);rig.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())})}try{const gltf=await new Promise((resolve,reject)=>loader.load(asset.url,resolve,undefined,reject));rig=gltf.scene;rig.name=asset.name;scene.add(rig);clips=gltf.animations||[];indexNodes();if(atlas)rig.traverse(o=>{if(o.isMesh){o.material=(Array.isArray(o.material)?o.material:[o.material]).map(m=>{const c=m.clone();c.map=atlas;c.needsUpdate=true;return c});if(o.material.length===1)o.material=o.material[0]}});setArmour([/.*/],false);frame();$('rigModelName').textContent=asset.name;$('rigStats').textContent=Object.keys(nodes).length+' nodes · '+armour.length+' integrated armour meshes · '+clips.length+' clips';status('Original model loaded from Bloxd static media.');window.dispatchEvent(new CustomEvent('bloxd-studio:model-loaded',{detail:{root:rig}}))}catch(e){status('Bloxd model could not load. Check network/CORS access: '+e.message);$('rigModelName').textContent='Model unavailable'}}
 new THREE.TextureLoader().load(BLOXD_ASSETS.player.atlas,t=>{atlas=t;t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;if(rig)loadVariant($('rigVariant').value)},undefined,()=>status('Player atlas could not be loaded.'));
 $('rigVariant').onchange=e=>loadVariant(e.target.value);
 for(const id of ['rigSkin','rigShirt','rigPants','rigHair'])$(id).oninput=e=>{if(!rig)return;const value=e.target.value;rig.traverse(o=>{if(!o.isMesh)return;const n=o.name.toLowerCase();if((id==='rigSkin'&&/head|arm|hand|skin/i.test(n))||(id==='rigShirt'&&/body|torso/i.test(n))||(id==='rigPants'&&/leg|boot/i.test(n))||(id==='rigHair'&&/hair/i.test(n)))(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.color.set(value))})};
 $('rigChest').onchange=e=>setArmour([/Body|Torso|Chest|LowerBody|Gauntlet|Shoulder/i],e.target.checked);
 $('rigHelmet').onchange=e=>setArmour([/Head|Helmet/i],e.target.checked);
 $('rigCape').onchange=e=>setArmour([/Cape|Back/i],e.target.checked);
 $('rigPose').onchange=e=>{if(!rig)return;const p=e.target.value;for(const [n,o] of Object.entries(nodes)){if(!o.isObject3D)continue;if(/ArmLeftMesh|LeftArm/i.test(n))o.rotation.z=p==='wave'?.9:p==='run'?.4:0;if(/ArmRightMesh|RightArm/i.test(n))o.rotation.z=p==='run'?-.4:0;if(/LegLeftMesh|LeftLeg/i.test(n))o.rotation.x=p==='run'?.6:0;if(/LegRightMesh|RightLeg/i.test(n))o.rotation.x=p==='run'?-.6:0;if(/HeadMesh|^Head$/i.test(n))o.rotation.y=p==='look'?.45:0}};
 $('rigReset').onclick=()=>{$('rigPose').value='idle';$('rigPose').dispatchEvent(new Event('change'));rig?.rotation.set(0,0,0);controls.reset();frame()};
 $('rigTexture').onchange=async e=>{const f=e.target.files[0];if(!f||!rig)return;const tex=await new THREE.TextureLoader().loadAsync(URL.createObjectURL(f));tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;rig.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.map=tex;m.needsUpdate=true})});status('Applied custom atlas to the original rig')};
 $('rigExport').onclick=()=>{if(!rig)return status('Load the original Bloxd rig first');new GLTFExporter().parse(rig,data=>{const blob=new Blob([data],{type:'model/gltf-binary'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='bloxd-player-rig.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},e=>status(e.message),{binary:true,animations:clips})};
 $('rigFrame').onclick=frame;loadVariant('player');
}
