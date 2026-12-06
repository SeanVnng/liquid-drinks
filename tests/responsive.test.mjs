import assert from 'node:assert/strict';
import {orthographicFrame,perspectiveDistance,dragIntent} from '../product-layout.mjs';

// A narrow canvas must retain room for the carton at every yaw, after resize.
for(const aspect of [.25,.5,.75,1,1.8,3]){
  for(const detail of [true,false]){
    const frame=orthographicFrame(aspect,detail,true);
    assert.ok(frame.halfWidth>=1.65-1e-10);
    assert.ok(frame.halfHeight>=2.15);
    assert.ok(Math.abs(frame.halfWidth/frame.halfHeight-aspect)<1e-10);
  }
}
// Conservative rotated extents fit both axes, even at the nearest depth.
for(const aspect of [.35,.6,1,1.7]){
  const size={width:1.15,height:3,depth:.9};
  const distance=perspectiveDistance(size,aspect);
  const z=Math.hypot(size.width,size.depth)/2+size.height*.3;
  const halfY=(distance-z)*Math.tan(15*Math.PI/180);
  const halfX=halfY*aspect;
  assert.ok(halfX>=Math.hypot(size.width,size.depth)/2+size.height*.06);
  assert.ok(halfY>=Math.hypot(size.height,Math.max(size.width,size.depth))/2);
}
assert.ok(perspectiveDistance({width:1,height:3,depth:1},.4)>perspectiveDistance({width:1,height:3,depth:1},1));
assert.equal(dragIntent(3,4,'touch'),'pending');
assert.equal(dragIntent(2,30,'touch'),'scroll');
assert.equal(dragIntent(-30,4,'touch'),'rotate');
assert.equal(dragIntent(15,18,'touch'),'scroll');
assert.equal(dragIntent(0,20,'mouse'),'rotate');
console.log('Responsive: camera framing, resize and touch intent passed.');
