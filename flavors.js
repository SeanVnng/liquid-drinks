// Modèles fournis : textures intégrées, face avant +Z et axe vertical Y.
export const flavors = [
 {name:'PURE WATER',title:'Pure Water',color:'#008bda',accent:'#005dba',ink:'#ffffff',tag:'KEEP YOUR FLOW.',description:'Your blue-sky hydration ritual. A clean personality in a 350 ml carton that goes wherever you move.',thumbnail:'./assets/products/water.png',model:'./assets/models/liquid-pure-water.glb'},
 {name:'WHITE PEACH / ELDERFLOWER',title:'White Peach / Elderflower',color:'#f49c41',accent:'#ed7948',ink:'#ffffff',tag:'SOFT FRUIT. FRESH PERSPECTIVE.',description:'White peach meets elderflower. A sunny, floral personality for your next adventure and everything in between.',thumbnail:'./assets/products/peach.png',model:'./assets/models/liquid-white-peach-elderflower.glb'},
 {name:'STRAWBERRY / RHUBARB',title:'Strawberry / Rhubarb',color:'#b70c31',accent:'#ed3269',ink:'#ffffff',tag:'BRIGHT FRUIT. BOLD MOVES.',description:'Strawberry and rhubarb, with a bold red attitude. A bright flavor concept for finding your own rhythm.',thumbnail:'./assets/products/strawberry.png',model:'./assets/models/liquid-strawberry-rhubarb.glb'},
 {name:'APPLE / CUCUMBER',title:'Apple / Cucumber',color:'#458b0f',accent:'#80bb2f',ink:'#ffffff',tag:'FRESH THINKING.',description:'Apple meets cucumber in a fresh green pairing. Your 350 ml sidekick for everyday movement and your next big plan.',thumbnail:'./assets/products/apple.png',model:'./assets/models/liquid-apple-cucumber.glb'},
 {name:'WATERMELON / KIWI',title:'Watermelon / Kiwi',color:'#df1e3e',accent:'#508e16',ink:'#ffffff',tag:'JUICY FRUIT. FRESH FLOW.',description:'Watermelon meets kiwi. A vivid red-and-green pairing that brings a fresh personality to your 350 ml hydration ritual.',thumbnail:'./assets/products/watermelon.png',model:'./assets/models/liquid-watermelon-kiwi.glb'},
];

// Maquette : mêmes données fictives que les étiquettes GLB, par brique de 350 ml.
// Chaque produit possède son propre tableau, modifiable ici indépendamment.
const conceptNutrition = [
 ['Énergie','34 kJ / 8 kcal'], ['Matières grasses','0 g'],
 ['dont acides gras saturés','0 g'], ['Glucides','2 g'], ['dont sucres','0 g'],
 ['Protéines','0 g'], ['Sel','0,55 g'], ['Sodium (Na+)','220 mg'],
 ['Potassium (K+)','175 mg'], ['Magnésium (Mg2+)','60 mg'],
];
flavors.forEach(flavor => { flavor.nutrition=conceptNutrition.map(row=>[...row]); });
