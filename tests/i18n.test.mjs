import assert from 'node:assert/strict';
import dictionary from '../translations.js';
import {flavors} from '../flavors.js';
const expected=['Agua natural','Melocotón y flor de saúco','Fresa y ruibarbo','Manzana y pepino','Sandía y kiwi'];
flavors.forEach((flavor,index)=>{
 assert.equal(dictionary[flavor.title].en,flavor.title);
 assert.equal(dictionary[flavor.title].es,expected[index]);
 assert.equal(dictionary[flavor.name].en,flavor.name);
 assert.equal(dictionary[flavor.name].es,expected[index].toUpperCase());
});
assert.equal(dictionary['Keep the city flowing'].es,'Mantén el movimiento');
assert.equal(dictionary['1,000 STEPS → 10 POINTS'].es,'1.000 PASOS → 10 PUNTOS');
for(const key of ['YOUR MOVEMENT. YOUR REWARDS.','KEEP YOUR FLOW.','Good questions.','Clear answers.','How do I earn LIQUID points?','How many steps for a LIQUID drink?','THREE NEW FLAVOURS. YOUR CALL.','Nutrition ↻']){
 assert.ok(dictionary[key]?.es && dictionary[key].es!==dictionary[key].en,`Missing Spanish translation: ${key}`);
}
console.log('English product names, Spanish product order, slogan and key translations: OK.');
