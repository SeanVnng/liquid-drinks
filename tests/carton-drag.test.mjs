import assert from 'node:assert/strict';
import {bindCartonDrag} from '../carton-drag.mjs';
import {rotationGain} from '../product-layout.mjs';

class Surface extends EventTarget {
  clientWidth=300; capture=null;
  classList={add(){},remove(){}};
  closest(){return null;}
  focus(){}
  setPointerCapture(id){this.capture=id;}
  hasPointerCapture(id){return this.capture===id;}
  releasePointerCapture(){this.capture=null;}
}
function fixture(reduce=false){
  const element=new Surface(),frames=new Map(),preference=new EventTarget();
  preference.matches=reduce;
  let time=0,id=0,pose={yaw:0,pitch:0},changes=0;
  const control=bindCartonDrag(element,{
    getPose:()=>pose,onChange:value=>{pose=value;changes++;},reduced:preference,
    raf:callback=>{frames.set(++id,callback);return id;},caf:key=>frames.delete(key),now:()=>time
  });
  const send=(type,x,y,stamp,pointerType='touch')=>{
    time=stamp; const event=new Event(type);
    Object.defineProperties(event,Object.fromEntries(Object.entries({button:0,isPrimary:true,pointerId:1,pointerType,clientX:x,clientY:y,timeStamp:stamp}).map(([key,value])=>[key,{value}])));
    element.dispatchEvent(event);
  };
  const flush=()=>{let count=0;while(frames.size){assert.ok(++count<150,'Coasting must settle');time+=16;const callbacks=[...frames.values()];frames.clear();callbacks.forEach(callback=>callback(time));}};
  return {element,control,send,flush,frames,get pose(){return pose;},get changes(){return changes;}};
}

// One uninterrupted finger stroke is a whole revolution, not many small drags.
for(const direction of [1,-1]){
  const f=fixture();f.send('pointerdown',30,100,0);
  for(let i=1;i<=5;i++)f.send('pointermove',30+direction*i*45,102,i*16);
  assert.ok(Math.abs(f.pose.yaw-direction*Math.PI*2)<1e-10);
  const held=f.pose.yaw;
  f.send('pointerup',30+direction*225,102,85);f.flush();
  assert.ok(Math.abs(f.pose.yaw)>Math.abs(held));
  assert.ok(Math.abs(f.pose.yaw-held)<=1.4+1e-10,'Inertia stays bounded');
  assert.equal(f.pose.pitch,0);assert.equal(f.element.capture,null);
  f.control.dispose();
}
// Screen width changes the gain, while the same relative swipe keeps its angle.
for(const width of [240,300,390,800])assert.ok(Math.abs(rotationGain(width,'touch')*width*.75-Math.PI*2)<1e-10);

// A vertical gesture never changes the bottle or starts inertia.
{
  const f=fixture();f.send('pointerdown',100,100,0);f.send('pointermove',102,130,16);f.send('pointermove',160,200,32);f.send('pointerup',160,200,40);f.flush();
  assert.equal(f.changes,0);f.control.dispose();
}
// Native touch cancellation, explicit reset and reduced motion stop immediately.
for(const stop of ['pointercancel','lostpointercapture','pause','reset','reduced']){
  const f=fixture(stop==='reduced');f.send('pointerdown',30,100,0);f.send('pointermove',130,102,30);
  if(stop==='pointercancel'||stop==='lostpointercapture')f.send(stop,130,102,35);
  else f.send('pointerup',130,102,stop==='pause'?200:35);
  if(stop==='reset')f.control.cancel();
  const held=f.pose.yaw;f.flush();assert.equal(f.pose.yaw,held,stop);f.control.dispose();
}
// A new gesture takes over a moving bottle without a jump or two competing loops.
{
  const f=fixture();f.send('pointerdown',0,0,0);f.send('pointermove',100,0,30);f.send('pointerup',100,0,35);
  assert.ok(f.frames.size);const held=f.pose.yaw;
  f.send('pointerdown',0,0,40);assert.equal(f.frames.size,0);
  f.send('pointermove',-50,0,70);assert.ok(Math.abs(f.pose.yaw-(held-50*rotationGain(300,'touch')))<1e-10);
  f.control.dispose();assert.equal(f.frames.size,0);
}
// Desktop retains two-axis direct dragging, with no automatic coast.
{
  const f=fixture();f.send('pointerdown',0,0,0,'mouse');f.send('pointermove',100,50,30,'mouse');f.send('pointerup',100,50,35,'mouse');f.flush();
  assert.equal(f.pose.yaw,1.2);assert.equal(f.pose.pitch,.3);f.control.dispose();
}
console.log('Carton touch: full swipes, bounded inertia, vertical scroll, cancellation and reset passed.');
