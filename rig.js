import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createBloxdPlayerRig } from './bloxd-rig-runtime.js';

const $=id=>document.getElementById(id);
const host=$('rigCanvas');
if(host){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x202124);
 const camera=new THREE.PerspectiveCamera(40,1,.05,5000);camera.position.set(3,2.2,4);
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,1,0);
 scene.add(new THREE.HemisphereLight(0xffffff,0x59616a,2));
 const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(4,7,5);scene.add(key);
 scene.add(new THREE.GridHelper(8,16,0x555d66,0x30363d));
 let actor=null,rig=null,mixer=null,activeAction=null,clips=[],last=0;
 const status=s=>{if($('rigStatus'))$('rigStatus').textContent=s;};
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(w&&h){camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}};
 new ResizeObserver(resize).observe(host);resize();
 renderer.setAnimationLoop(now=>{const dt=last?Math.min((now-last)/1000,.05):0;last=now;mixer?.update(dt);controls.update();renderer.render(scene,camera);});
 function frame(){if(!rig)return;rig.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(rig),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),span=Math.max(size.x,size.y,size.z,.5);controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(span*1.65,span*1.1,span*2.1));camera.near=span/1000;camera.far=span*100;camera.updateProjectionMatrix();}
 function fillPresets(){const select=$('rigVariant');select.innerHTML='';for(const [id,preset] of Object.entries(actor.catalog.presets||{})){const option=document.createElement('option');option.value=id;option.textContent=id.charAt(0).toUpperCase()+id.slice(1);select.append(option);}select.value='bob';}
 function fillAnimations(){const select=$('rigPose');select.innerHTML='<option value="">Idle / Rest</option>';for(const [id,clip] of Object.entries(actor.clipById)){const option=document.createElement('option');option.value=id;option.textContent=clip.name+(clip.userData.emote?' · Emote':'');select.append(option);} }
 async function loadVariant(presetId='bob'){
  status('Loading original Bloxd player rig…');
  try{
   if(!actor){actor=await createBloxdPlayerRig({baseUrl:'./assets/bloxd/'});rig=actor.group;scene.add(rig);clips=actor.clips;mixer=new THREE.AnimationMixer(rig);fillPresets();fillAnimations();}
   const preset=actor.catalog.presets[presetId]||actor.catalog.presets.bob;
   await actor.setAppearance(preset);frame();
   $('rigModelName').textContent='Bloxd Player · '+presetId;
   $('rigStats').textContent=actor.skeleton.bones.length+' real bones · '+Object.keys(actor.data.meshes).length+' source meshes · '+clips.length+' source clips · '+actor.catalog.order.length+' cosmetic slots';
   status('Original Bloxd rig.bin and the real cosmetic atlas are loaded locally.');
   window.dispatchEvent(new CustomEvent('bloxd-studio:player-rig-loaded',{detail:{root:rig,actor}}));
  }catch(error){status('Original Bloxd player rig failed: '+error.message);$('rigModelName').textContent='Bloxd rig unavailable';console.error(error);}
 }
 function playAnimation(id){
  if(!actor||!mixer)return;
  mixer.stopAllAction();activeAction=null;actor.resetPose();
  if(id==='look'){const head=actor.bones.Head;if(head)head.rotation.y=.45;return;}
  if(!id)return;
  const clip=actor.clipById[id];if(!clip)return;
  activeAction=mixer.clipAction(clip);activeAction.setLoop(clip.userData.loop?THREE.LoopRepeat:THREE.LoopOnce,clip.userData.loop?Infinity:1);activeAction.clampWhenFinished=!clip.userData.loop;activeAction.reset().play();
 }
 $('rigVariant').onchange=e=>loadVariant(e.target.value);
 $('rigPose').onchange=e=>playAnimation(e.target.value);
 $('rigChest').onchange=e=>actor?.setArmour('Chestplate',$('rigArmourMaterial')?.value||'Iron',e.target.checked).catch(error=>status(error.message));
 $('rigHelmet').onchange=e=>actor?.setArmour('Helmet',$('rigArmourMaterial')?.value||'Iron',e.target.checked).catch(error=>status(error.message));
 $('rigCape').onchange=async e=>{if(!actor)return;const back=actor.catalog.items.back.find(item=>item[0]!=='back_none');await actor.setAppearance({back:e.target.checked&&back?back[0]:'back_none'});};
 $('rigArmourMaterial')?.addEventListener('change',async e=>{for(const [slot,id] of [['Chestplate','rigChest'],['Helmet','rigHelmet']])if($(id).checked)await actor?.setArmour(slot,e.target.value,true);});
 $('rigSkeleton')?.addEventListener('change',e=>{if(actor)actor.helper.visible=e.target.checked;});
 $('rigReset').onclick=()=>{if(!actor)return;$('rigPose').value='';mixer?.stopAllAction();actor.resetPose();rig.rotation.set(0,0,0);controls.reset();frame();};
 $('rigFrame').onclick=frame;
 $('rigTexture').onchange=async e=>{const file=e.target.files[0];if(!file||!actor)return;const url=URL.createObjectURL(file);try{const image=await new THREE.TextureLoader().loadAsync(url);image.colorSpace=THREE.SRGBColorSpace;image.magFilter=THREE.NearestFilter;image.minFilter=THREE.NearestFilter;image.flipY=false;actor.body.material.map?.dispose?.();actor.body.material.map=image;actor.body.material.needsUpdate=true;status('Applied the custom atlas to the original skinned Bloxd body.');}finally{URL.revokeObjectURL(url);}};
 $('rigExport').onclick=()=>{if(!rig||!actor)return status('Load the original Bloxd player rig first.');new GLTFExporter().parse(rig,data=>{const blob=new Blob([data],{type:'model/gltf-binary'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='bloxd-original-player-rig.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},error=>status('GLB export failed: '+error.message),{binary:true,animations:clips});};
 loadVariant('bob');
}
