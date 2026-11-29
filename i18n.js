import dictionary from './translations.js';
let lang='en';try{lang=localStorage.getItem('liquid-language')==='es'?'es':'en';}catch{}
export const language=()=>lang;
export const locale=()=>lang==='es'?'es-ES':'en-GB';
export const t=key=>dictionary[key]?.[lang]||key;
const records=new WeakMap(),attrs=new WeakMap();
function text(node){const value=node.nodeValue;if(!value?.trim()||node.parentElement?.closest('script,style,code'))return;let r=records.get(node);if(!r||value!==r.output)r={source:value.trim(),prefix:value.match(/^\s*/)[0],suffix:value.match(/\s*$/)[0]};r.output=r.prefix+t(r.source)+r.suffix;records.set(node,r);if(value!==r.output)node.nodeValue=r.output;}
function element(el){if(el.matches('script,style'))return;let values=attrs.get(el)||{};for(const attr of ['aria-label','alt','placeholder','title']){if(!el.hasAttribute(attr))continue;const value=el.getAttribute(attr);let r=values[attr];if(!r||r.output!==value)r={source:value};r.output=t(r.source);values[attr]=r;if(value!==r.output)el.setAttribute(attr,r.output);}attrs.set(el,values);}
function tree(root){if(root.nodeType===3){text(root);return;}if(root.nodeType!==1)return;element(root);root.querySelectorAll('*').forEach(element);const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode())text(n);}
function apply(){document.documentElement.lang=lang;tree(document.body);document.title=t('LIQUID — Keep your flow.');document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));document.dispatchEvent(new Event('liquid:languagechange'));document.dispatchEvent(new Event('liquid:layoutchange'));}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;try{localStorage.setItem('liquid-language',lang);}catch{}apply();}));
const observer=new MutationObserver(changes=>{for(const c of changes){if(c.type==='characterData')text(c.target);else if(c.type==='attributes')element(c.target);else c.addedNodes.forEach(tree);}});
observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','alt','placeholder','title']});apply();
