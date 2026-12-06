import assert from 'node:assert/strict';
import {balance,redeem,discountedPrice,stepPreview,REWARDS,stepsForReward} from '../move-core.mjs';
const fresh={demoSteps:0,sensorSteps:0,spent:0,history:[]};
assert.equal(balance({...fresh,demoSteps:1000}).earned,10);
assert.equal(balance({...fresh,demoSteps:99}).earned,0);
assert.equal(balance({...fresh,demoSteps:999,sensorSteps:1}).earned,10);
assert.equal(balance({...fresh,demoSteps:1000}).kcal,40);
assert.equal(redeem(fresh,'carton','DEMO','16/11/2026'),null);
const redeemed=redeem({...fresh,demoSteps:75000},'carton','DEMO','16/11/2026');
assert.equal(balance(redeemed).available,250);
assert.equal(redeem(redeemed,'carton','DEMO2','16/11/2026'),null);
const gym=redeem({...fresh,demoSteps:400000},'fitness25','DEMO','16/11/2026');
assert.equal(balance(gym).available,0);
assert.equal(discountedPrice(35,10),31.5);
assert.equal(discountedPrice(35,20),28);
assert.equal(discountedPrice(35,25),26.25);
assert.equal(fresh.spent,0);
console.log('Pas/points, kcal indicatives, paliers, déduction du solde et tarifs : OK.');


for(const [steps,discount] of [[0,0],[99999,0],[100000,10],[249999,10],[250000,20],[399999,20],[400000,25],[500000,25]]) assert.equal(stepPreview(steps).discount,discount);
assert.equal(stepPreview(8420).points,84);
assert.equal(stepPreview(8420).nextReward,'carton');
assert.equal(stepPreview(8420).remaining,41580);
assert.equal(stepPreview(50000).nextReward,'fitness10');
assert.equal(stepPreview(100000).progress,.25);
assert.equal(stepPreview(250000).progress,.625);
assert.equal(stepPreview(500000).progress,1);
assert.equal(stepPreview(1000).discount,0); // revenir en arrière retire la remise simulée
console.log('Simulation live : jauge, points et paliers réversibles OK.');
assert.equal(stepPreview(500000).steps,400000); assert.equal(stepPreview(500000).points,4000);
assert.equal(stepPreview(NaN).steps,0);
assert.equal(stepPreview(Infinity).steps,0);
assert.equal(stepPreview(-100).steps,0);
for(const reward of REWARDS){
 const steps=stepsForReward(reward);
 assert.equal(redeem({...fresh,demoSteps:steps-1},reward.id,'BELOW','2026-12-06'),null);
 const claimed=redeem({...fresh,demoSteps:steps},reward.id,'EXACT','2026-12-06');
 assert.equal(balance(claimed).available,0);
 assert.equal(redeem(claimed,reward.id,'AGAIN','2026-12-06'),null);
}
