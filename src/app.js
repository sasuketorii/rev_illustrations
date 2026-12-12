import {catalog} from './data.js';
import {search,topics,categories,filePath} from './catalog.js';
import {blue,renderSVG} from './motion.js';
import {register} from './webmcp.js';

const $=s=>document.querySelector(s);
const variant=$('#variant'),q=$('#q'), cat=$('#category'), color=$('#accent'), pause=$('#pause');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cache=new Map(), pictures=new Map(), near=new Set(), visible=new Set();
let topic=0,stopped=false,toastTimer,heroIndex=0;
const cards=[...document.querySelectorAll('article')];
const picks=[22,24,1,34,60,71,84];
function notify(text){
  $('#toast').textContent=text;$('#toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,3000);
}
function load(item){
  if(!cache.has(item.key)){
    const promise=fetch('/illustrations/'+item.key+'.svg').then(async r=>{
      if(!r.ok) throw Error('取得できませんでした');
      const src=await r.text();
      if(!src.startsWith('<svg ')||!src.includes('data-motion=')) throw Error('SVGを取得できませんでした');
      return src;
    }).catch(e=>{cache.delete(item.key);throw e});
    cache.set(item.key,promise);
  }
  return cache.get(item.key);
}
function objectUrl(text){
  return URL.createObjectURL(new Blob([text],{type:'image/svg+xml;charset=utf-8'}));
}
function retire(pic){
  if(pic.url) URL.revokeObjectURL(pic.url);
  pic.url=null;
}
async function paint(img){
  const pic=pictures.get(img),item=pic.item;
  const animated=visible.has(img)&&!stopped&&!reduced.matches&&!document.hidden;
  const key=[item.key,animated,color.value,variant.value].join('/');
  const frame=img.parentElement.querySelector('source');
  const reset=()=>{
    if(frame)frame.srcset=variant.value==='line'?frame.dataset.lineSrc:img.getAttribute('src');
    else img.src=filePath(item,variant.value);
    retire(pic);
  };
  if(!near.has(img)){
    reset();pic.key=null;return;
  }
  if(pic.key===key)return;
  pic.key=key;
  try{
    let url=filePath(item,variant.value,animated);
    if(color.value!==blue){
      const raw=await load(item);
      if(pic.key!==key)return;
      url=objectUrl(renderSVG(raw,item,animated,color.value,variant.value));
    }
    if(frame)frame.srcset=url;
    else img.src=url;
    retire(pic);if(url.startsWith('blob:'))pic.url=url;
  }catch{if(pic.key===key){pic.key=null;reset()}}
}
const preload=new IntersectionObserver(entries=>{
  for(const e of entries){
    if(e.isIntersecting) near.add(e.target);else near.delete(e.target);
    paint(e.target);
  }
},{rootMargin:'380px 0px'});
const watcher=new IntersectionObserver(entries=>{
  for(const e of entries){
    if(e.isIntersecting) visible.add(e.target);else visible.delete(e.target);
    paint(e.target);
  }
});
function observe(img,item){
  pictures.set(img,{item});
  preload.observe(img);watcher.observe(img);
}
function preview(){
  for(const img of near)paint(img);
  const off=stopped||reduced.matches;
  pause.setAttribute('aria-pressed',String(off));
  pause.disabled=reduced.matches;
  pause.textContent=reduced.matches?'端末設定で静止中':off?'▷　動きを再生':'Ⅱ　動きを止める';
}
function hero(step){
  heroIndex=(heroIndex+step+picks.length)%picks.length;
  const a=catalog[picks[heroIndex]-1],img=$('#hero');
  pictures.get(img).item=a;img.alt=a.alt;
  $('#caption').textContent='FIG. '+a.id+'　'+a.name;
  paint(img);
}
function filter(){
  const selected=new Set(search(catalog,q.value,topic,cat.value));
  cards.forEach((card,i)=>card.hidden=!selected.has(catalog[i]));
  $('#count').textContent=selected.size+' / '+catalog.length+' 点';
  $('#reset').hidden=!topic&&!q.value&&!cat.value;
  $('#empty').hidden=selected.size!==0;
  [...$('#tabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===topic)));
}
async function copy(a,mode){
  const animated=mode==='code',hex=color.value,style=variant.value;
  const source=load(a).then(raw=>renderSVG(raw,a,animated,hex,style));
  try{
    if(mode==='download'){
      const url=objectUrl(await source);
      const link=document.createElement('a');
      link.download=a.key+'.svg';link.href=url;document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      return;
    }
    try{
      if(navigator.clipboard?.write && window.ClipboardItem){
        const blob=source.then(s=>new Blob([s],{type:'text/plain'}));
        await navigator.clipboard.write([new ClipboardItem({'text/plain':blob})]);
      }else{
        const text=await source;
        await navigator.clipboard.writeText(text);
      }
      notify(a.name+'の'+(animated?'アニメーションコード':'Figma用SVG')+'をコピーしました');
    }catch{
      const area=$('#manual textarea');area.value=await source;
      $('#manual').showModal();area.focus();area.select();
    }
  }catch{notify('素材を取得できませんでした。通信を確認してもう一度お試しください。')}
}
for(const [i,label] of topics.entries()){
  const b=document.createElement('button');b.textContent=label;
  b.onclick=()=>{topic=i;cat.value='';filter();b.scrollIntoView({block:'nearest',inline:'nearest'})};
  $('#tabs').append(b);
}
for(const c of categories)cat.add(new Option(c,c));
for(const [i,card] of cards.entries()){
  const a=catalog[i];
  observe(card.querySelector('img'),a);
  card.addEventListener('click',e=>{
    const b=e.target.closest('[data-copy]');
    if(b)copy(a,b.dataset.copy);
  });
}
observe($('#hero'),catalog[picks[0]-1]);
$('#prev').onclick=()=>hero(-1);$('#next').onclick=()=>hero(1);
q.oninput=filter;cat.onchange=()=>{topic=0;filter()};
$('#reset').onclick=()=>{q.value=cat.value='';topic=0;filter()};
let selection;
color.oninput=()=>{clearTimeout(selection);selection=setTimeout(preview,60)};
color.onchange=preview;
$('#resetColor').onclick=()=>{color.value=blue;preview()};
variant.onchange=preview;
pause.onclick=()=>{stopped=!stopped;preview()};
reduced.addEventListener('change',preview);
document.addEventListener('visibilitychange',preview);
document.querySelectorAll('.guide').forEach(b=>b.onclick=()=>$('#help').showModal());
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.addEventListener('click',e=>{if(!e.target.closest('details'))$('details').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('details').open=false});
function revealCard(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target||target.tagName!=='ARTICLE')return;
  if(target.hidden){
    q.value=cat.value='';topic=0;filter();
    target.scrollIntoView({block:'start'});
  }
}
window.addEventListener('hashchange',revealCard);
filter();revealCard();preview();register(catalog,load);
