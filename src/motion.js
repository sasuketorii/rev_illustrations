import {conveyor} from './conveyor.js';
import {animateScene} from './scenes.js';
export const blue='#1468f6';
function shade(hex, amount, target){
  return '#'+hex.slice(1).match(/../g).map(h=>Math.round(parseInt(h,16)*(1-amount)+target*amount).toString(16).padStart(2,'0')).join('');
}
export function renderSVG(original, item, animated=true, accent=blue, variant='single'){
  if(!/^#[0-9a-f]{6}$/i.test(accent)) throw Error('色は6桁のHEXで指定してください');
  const palette = {'#1468f6':accent,'#0547c2':shade(accent,.27,0),'#deeaff':shade(accent,.85,255),'#accbff':shade(accent,.64,255)};
  let svg=accent.toLowerCase()===blue ? original : original.replace(/#1468f6|#0547c2|#deeaff|#accbff/gi,h=>palette[h.toLowerCase()]);
  svg=svg.replace('<svg ', '<svg role="img" aria-label="'+item.name+'" ');
  const line=variant==='line';
  if(!line&&variant!=='single')throw Error('表示形式を確認してください');
  const finish=s=>line?s.replace(/^(<svg [^>]+>)([\s\S]*)<\/svg>/,(_,tag,art)=>tag+conveyor(art,item.id,animated,accent,palette['#0547c2'],palette['#deeaff'])+'</svg>'):s;
  if(!animated) return finish(svg.replace(/ data-motion="[a-z]+"/g,''));
  return finish(animateScene(svg,item,variant));
}
