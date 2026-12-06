// Steps accumulate across days; these thresholds are not daily activity targets.
export const STEPS_PER_POINT=100;
export const POINTS_PER_STEP=1/STEPS_PER_POINT;
export const PREVIEW_MAX_STEPS=400000;
export const KCAL_PER_STEP=.04; // estimation illustrative pour la maquette
export const REWARDS=[
 {id:'carton',symbol:'350ml',title:'A LIQUID carton',cost:500,detail:'Collect at a proposed LIQUID station.'},
 {id:'fitness10',symbol:'−10%',title:'Fitness discount',cost:1000,detail:'Proposed discount · 100,000 accumulated steps.',discount:10},
 {id:'fitness20',symbol:'−20%',title:'Fitness discount',cost:2500,detail:'Proposed discount · 250,000 accumulated steps.',discount:20},
 {id:'fitness25',symbol:'−25%',title:'Fitness discount',cost:4000,detail:'Proposed discount · 400,000 accumulated steps.',discount:25},
];
export const validCount=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000000;
export const pointsForSteps=steps=>Math.floor(steps/STEPS_PER_POINT);
export const stepsForReward=reward=>reward.cost*STEPS_PER_POINT;
export function balance(state){const steps=state.demoSteps+state.sensorSteps,earned=pointsForSteps(steps);return {steps,earned,available:Math.max(0,earned-state.spent),kcal:Math.round(steps*KCAL_PER_STEP)};}
export function redeem(state,id,code,date){const reward=REWARDS.find(r=>r.id===id);if(!reward||balance(state).available<reward.cost)return null;return {...state,spent:state.spent+reward.cost,history:[{id,code,date},...state.history].slice(0,20)};}
export function discountedPrice(price,percent){return Math.round(price*(100-percent))/100;}
// Simulation absolute, réversible : déplacer la barre ne crédite jamais le portefeuille.
export function stepPreview(value){
 const input=Number(value);
 const steps=Number.isFinite(input)?Math.min(PREVIEW_MAX_STEPS,Math.max(0,Math.round(input))):0;
 const points=pointsForSteps(steps);
 const unlocked=REWARDS.filter(reward=>points>=reward.cost);
 const discount=Math.max(0,...unlocked.map(reward=>reward.discount||0));
 const nextReward=REWARDS.find(reward=>points<reward.cost);
 const next=nextReward?stepsForReward(nextReward):undefined;
 return {steps,points,kcal:Math.round(steps*KCAL_PER_STEP),progress:steps/PREVIEW_MAX_STEPS,discount,next,nextReward:nextReward?.id,remaining:next?next-steps:0};
}
