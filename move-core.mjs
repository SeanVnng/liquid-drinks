export const POINTS_PER_STEP=.1;
export const KCAL_PER_STEP=.04; // estimation illustrative pour la maquette
export const REWARDS=[
 {id:'carton',symbol:'350ml',title:'Une brique LIQUID',cost:300,detail:'À retirer dans un distributeur du réseau envisagé.'},
 {id:'fitness10',symbol:'−10%',title:'Fitness Park',cost:1000,detail:'Réduction d’abonnement proposée · 10 000 pas.',discount:10},
 {id:'fitness20',symbol:'−20%',title:'Fitness Park',cost:2500,detail:'Réduction d’abonnement proposée · 25 000 pas.',discount:20},
 {id:'fitness25',symbol:'−25%',title:'Fitness Park',cost:4000,detail:'Réduction d’abonnement proposée · 40 000 pas.',discount:25},
];
export const validCount=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000000;
export function balance(state){const steps=state.demoSteps+state.sensorSteps;return {steps,earned:Math.floor(steps/10),available:Math.max(0,Math.floor(steps/10)-state.spent),kcal:Math.round(steps*KCAL_PER_STEP)};}
export function redeem(state,id,code,date){const reward=REWARDS.find(r=>r.id===id);if(!reward||balance(state).available<reward.cost)return null;return {...state,spent:state.spent+reward.cost,history:[{id,code,date},...state.history].slice(0,20)};}
export function discountedPrice(price,percent){return Math.round(price*(100-percent))/100;}
// Simulation absolute, réversible : déplacer la barre ne crédite jamais le portefeuille.
export function stepPreview(value){
 const steps=Math.min(40000,Math.max(0,Math.round(Number(value)||0)));
 const points=Math.floor(steps/10),goal=40000;
 const discount=points>=4000?25:points>=2500?20:points>=1000?10:0;
 const next=[10000,25000,40000].find(threshold=>steps<threshold);
 return {steps,points,kcal:Math.round(steps*KCAL_PER_STEP),progress:Math.min(1,steps/goal),discount,next,remaining:next?next-steps:0};
}
