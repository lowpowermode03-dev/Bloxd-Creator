import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';

const $=id=>document.getElementById(id);
const host=$('rigCanvas');
if(host){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x171a1e);
 const camera=new THREE.PerspectiveCamera(40,1,.1,100);camera.position.set(3,2.2,4);
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,1,0);
 scene.add(new THREE.HemisphereLight(0xffffff,0x59616a,2));const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(4,7,5);scene.add(key);scene.add(new THREE.GridHelper(8,16,0x555d66,0x30363d));
 const rig=new THREE.Group();rig.name='Bloxd Player Rig';scene.add(rig);
 const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.82});
 const skin=mat('#d8a27b'),shirt=mat('#4779a8'),pants=mat('#343d4b'),shoe=mat('#24282e'),hair=mat('#493329'),armor=mat('#9ba6b2'),accent=mat('#d7b45c');
 const box=(name,w,h,d,m,x,y,z,parent=rig)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);parent.add(o);return o};
 const joint=(name,x,y,z)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);rig.add(g);return g};
 const torso=joint('Torso',0,1.45,0);box('Body',.62,.72,.32,shirt,0,0,0,torso);box('Neck',.2,.16,.2,skin,0,.43,0,torso);
 const head=joint('Head',0,1.98,0);box('Head mesh',.48,.48,.48,skin,0,0,0,head);box('Hair',.5,.13,.5,hair,0,.25,0,head);box('Left eye',.045,.045,.015,shoe,-.105,.03,-.245,head);box('Right eye',.045,.045,.015,shoe,.105,.03,-.245,head);
 const arms=[],legs=[];
 for(const side of [-1,1]){const s=side<0?'Left':'Right';const a=joint(s+' Arm',side*.39,1.72,0);box(s+' upper arm',.22,.43,.23,shirt,0,-.2,0,a);box(s+' hand',.2,.18,.22,skin,0,-.49,0,a);arms.push(a);
 const l=joint(s+' Leg',side*.17,1.05,0);box(s+' leg',.25,.62,.27,pants,0,-.27,0,l);box(s+' boot',.27,.18,.38,shoe,0,-.63,-.045,l);legs.push(l)}
 const cape=box('Cape',.48,.75,.055,accent,0,1.35,.21);cape.visible=false;
 const chest=box('Chest armour',.67,.74,.37,armor,0,1.45,-.015);chest.visible=false;
 const helmet=box('Helmet',.55,.22,.55,armor,0,2.25,0);helmet.visible=false;
 const scene2={rig,head,torso,arms,legs,skin,shirt,pants,hair,armor,accent,cape,chest,helmet};
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(w&&h){camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}};new ResizeObserver(resize).observe(host);resize();
 renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera)});
 const color=(id,m)=>$(id).addEventListener('input',e=>m.color.set(e.target.value));
 color('rigSkin',skin);color('rigShirt',shirt);color('rigPants',pants);color('rigHair',hair);
 ['rigCape','rigChest','rigHelmet'].forEach((id,i)=>$(id).onchange=e=>[cape,chest,helmet][i].visible=e.target.checked);
 $('rigPose').onchange=e=>{const p=e.target.value;arms[0].rotation.z=0;arms[1].rotation.z=0;legs[0].rotation.x=0;legs[1].rotation.x=0;head.rotation.set(0,0,0);if(p==='wave')arms[1].rotation.z=-2.35;if(p==='run'){arms[0].rotation.x=-.8;arms[1].rotation.x=.8;legs[0].rotation.x=.65;legs[1].rotation.x=-.65}if(p==='look')head.rotation.y=.55};
 $('rigReset').onclick=()=>{$('rigPose').value='idle';$('rigPose').dispatchEvent(new Event('change'));controls.reset()};
 $('rigTexture').onchange=async e=>{const f=e.target.files[0];if(!f)return;const tex=await new THREE.TextureLoader().loadAsync(URL.createObjectURL(f));tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;skin.map=tex;skin.color.set('#ffffff');skin.needsUpdate=true};
 $('rigExport').onclick=()=>new GLTFExporter().parse(rig,data=>{const blob=new Blob([data],{type:'model/gltf-binary'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='bloxd-player-rig.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},err=>alert(err.message),{binary:true});
}
