import assert from 'node:assert/strict';
import {balance,redeem,discountedPrice,stepPreview} from '../move-core.mjs';
const fresh={demoSteps:0,sensorSteps:0,spent:0,history:[]};
assert.equal(balance({...fresh,demoSteps:1000}).earned,100);
assert.equal(balance({...fresh,demoSteps:9}).earned,0);
assert.equal(balance({...fresh,demoSteps:999,sensorSteps:1}).earned,100);
assert.equal(balance({...fresh,demoSteps:1000}).kcal,40);
assert.equal(redeem(fresh,'carton','DEMO','16/11/2026'),null);
const redeemed=redeem({...fresh,demoSteps:5000},'carton','DEMO','16/11/2026');
assert.equal(balance(redeemed).available,200);
assert.equal(redeem(redeemed,'carton','DEMO2','16/11/2026'),null);
const gym=redeem({...fresh,demoSteps:40000},'fitness25','DEMO','16/11/2026');
assert.equal(balance(gym).available,0);
assert.equal(discountedPrice(35,10),31.5);
assert.equal(discountedPrice(35,20),28);
assert.equal(discountedPrice(35,25),26.25);
assert.equal(fresh.spent,0);
console.log('Pas/points, kcal indicatives, paliers, déduction du solde et tarifs : OK.');


for(const [steps,discount] of [[0,0],[9990,0],[10000,10],[24990,10],[25000,20],[39990,20],[40000,25],[50000,25]]) assert.equal(stepPreview(steps).discount,discount);
assert.equal(stepPreview(8420).points,842);
assert.equal(stepPreview(10000).progress,.25);
assert.equal(stepPreview(25000).progress,.625);
assert.equal(stepPreview(50000).progress,1);
assert.equal(stepPreview(1000).discount,0); // revenir en arrière retire la remise simulée
console.log('Simulation live : jauge, points et paliers réversibles OK.');
assert.equal(stepPreview(50000).steps,40000); assert.equal(stepPreview(50000).points,4000);
