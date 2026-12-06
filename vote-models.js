// Each voting flavour loads its complete GLB, including all four printed faces.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {perspectiveDistance, dragIntent} from './product-layout.mjs';

const models={mango:'mango-rush',coco:'coco-chill',mint:'mint-frost'};
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const resources=new Set(),views=[];
const sources=new Map();
let disposed=false;
const keep=value=>{resources.add(value);return value;};
function source(flavor){if(!sources.has(flavor))sources.set(flavor,new GLTFLoader().loadAsync(`./assets/models/liquid-${models[flavor]}.glb`).then(gltf=>{
  gltf.scene.traverse(node=>{if(node.isMesh){keep(node.geometry);for(const material of Array.isArray(node.material)?node.material:[node.material]){keep(material);for(const value of Object.values(material))if(value?.isTexture)keep(value);}}});return gltf.scene;
}));return sources.get(flavor);}
async function createView(element){
  let renderer,resize;
  try{
    const template=await source(element.dataset.voteModel);
    if(disposed)return;
    const flavor=element.dataset.voteModel;
    renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
    renderer.domElement.setAttribute('aria-hidden','true');element.append(renderer.domElement);
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,30);
    camera.position.set(0,.1,6.3);camera.lookAt(0,0,0);
    const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
    const environment=keep(pmrem.fromScene(room,.04));scene.environment=environment.texture;room.dispose();pmrem.dispose();
    scene.environmentIntensity=.4;
    scene.add(new THREE.HemisphereLight(0xffffff,0xbac9c0,.8));
    const light=new THREE.DirectionalLight(0xffffff,1.4);light.position.set(-3,4,6);scene.add(light);
    const model=template.clone(true);
    model.traverse(node=>{
      if(!node.isMesh)return;
      node.material=keep(node.material.clone());
      if(node.material.isMeshBasicMaterial)node.material.toneMapped=false;
    });
    const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3());
    model.position.sub(box.getCenter(new THREE.Vector3()));
    const pivot=new THREE.Group();pivot.add(model);pivot.scale.setScalar(3/size.y);pivot.rotation.set(0,-.15,-.035);scene.add(pivot);
    let poseFrame=0;
    const cancelPose=()=>{cancelAnimationFrame(poseFrame);poseFrame=0;};
    const render=()=>{if(!disposed){renderer.render(scene,camera);element.dataset.yaw=pivot.rotation.y.toFixed(3);}};
    const rotateTo=target=>{
      cancelPose();
      const from=pivot.rotation.y,to=target+Math.round((from-target)/(2*Math.PI))*2*Math.PI,start=performance.now();
      const tick=now=>{const p=reduced.matches?1:Math.min(1,(now-start)/600),ease=1-Math.pow(1-p,3);pivot.rotation.y=from+(to-from)*ease;pivot.rotation.x*=1-ease;render();if(p<1)poseFrame=requestAnimationFrame(tick);else poseFrame=0;};
      if(reduced.matches)tick(start+600);else poseFrame=requestAnimationFrame(tick);
    };
    const normalized={width:size.x*3/size.y,height:3,depth:size.z*3/size.y};
    const resizeView=()=>{
      const w=element.clientWidth,h=element.clientHeight;if(!w||!h)return;
      camera.aspect=w/h;camera.position.set(0,0,perspectiveDistance(normalized,camera.aspect,camera.fov));camera.lookAt(0,0,0);camera.updateProjectionMatrix();renderer.setSize(w,h,false);render();
    };
    resize=new ResizeObserver(resizeView);resize.observe(element);
    let drag=null;
    element.addEventListener('pointerdown',event=>{
      if(event.button!==0||!event.isPrimary)return;
      cancelPose();drag={id:event.pointerId,x:event.clientX,y:event.clientY,yaw:pivot.rotation.y,pitch:pivot.rotation.x,type:event.pointerType,intent:event.pointerType==='touch'?'pending':'rotate'};
      if(drag.intent==='rotate'){element.setPointerCapture(event.pointerId);element.focus({preventScroll:true});}
    });
    element.addEventListener('pointermove',event=>{
      if(!drag||event.pointerId!==drag.id)return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(drag.intent==='pending'){
        drag.intent=dragIntent(dx,dy,drag.type);
        if(drag.intent==='scroll'){drag=null;return;}
        if(drag.intent==='pending')return;
        element.setPointerCapture(event.pointerId);
      }
      pivot.rotation.y=drag.yaw+dx*.012;
      if(drag.type!=='touch')pivot.rotation.x=THREE.MathUtils.clamp(drag.pitch+dy*.006,-.5,.5);
      render();
    });
    const finish=event=>{if(drag?.id!==event.pointerId)return;drag=null;if(element.hasPointerCapture(event.pointerId))element.releasePointerCapture(event.pointerId);};
    ['pointerup','pointercancel','lostpointercapture'].forEach(type=>element.addEventListener(type,finish));
    element.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home'].includes(event.key))return;cancelPose();if(event.key==='ArrowLeft')pivot.rotation.y-=.2;else if(event.key==='ArrowRight')pivot.rotation.y+=.2;else pivot.rotation.set(0,-.15,-.035);event.preventDefault();render();});
    element.closest('.vote-card').querySelectorAll('[data-vote-view]').forEach(button=>button.addEventListener('click',()=>rotateTo(button.dataset.voteView==='back'?Math.PI-.15:-.15)));
    renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();cancelPose();renderer.domElement.hidden=true;element.querySelector('img').hidden=false;element.dataset.modelReady='false';element.closest('.vote-card').classList.remove('has-3d-preview');});
    resizeView();
    element.querySelector('img').hidden=true;element.dataset.modelReady='true';element.closest('.vote-card').classList.add('has-3d-preview');document.querySelector('#vote').classList.add('has-vote-models');
    if(!reduced.matches){pivot.rotation.y=-.65;rotateTo(-.15);}
    views.push({renderer,resize,cancelPose});
  }catch(error){resize?.disconnect();renderer?.domElement.remove();renderer?.dispose();console.warn('Vote 3D preview unavailable; keeping the supplied image.',error);}
}
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){observer.unobserve(entry.target);createView(entry.target);}}),{rootMargin:'250px'});
document.querySelectorAll('[data-vote-model]').forEach(element=>observer.observe(element));
addEventListener('pagehide',()=>{disposed=true;observer.disconnect();views.forEach(({renderer,resize,cancelPose})=>{cancelPose();resize.disconnect();renderer.dispose();});resources.forEach(resource=>resource.dispose());},{once:true});
