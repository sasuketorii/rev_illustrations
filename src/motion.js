import {conveyor,cycle} from './conveyor.js';
// 台座を固定し、対象の小物だけを動かす。長さは600×420の座標系に合わせる。
const frames = {
  drop: '0%,78%,100%{opacity:0;transform:translateY(-11px)}15%,40%{opacity:1;transform:none}66%{opacity:0;transform:translateY(27px)}',
  fall: '0%,80%,100%{opacity:0;transform:translateY(-6px)}20%{opacity:1}68%{transform:translateY(11px);opacity:0}',
  pop:'0%,78%,100%{transform:none}22%{transform:scale(.82);opacity:.42}44%{transform:scale(1.13)}61%{transform:none}',
  lift:'42%{transform:translateY(-12px)}76%{transform:translateY(1px)}',
  rise:'0%,76%,100%{transform:none}23%{transform:translateY(5px) scale(.93);opacity:.65}48%{transform:translateY(-14px)}',
  send:'40%{transform:translate(13px,-9px)}68%{transform:translate(4px,-3px)}',
  fly:'0%,100%{transform:none}23%{transform:translate(-9px,8px) rotate(-4deg)}55%{transform:translate(34px,-16px) rotate(3deg)}78%{transform:translate(16px,-8px)}',
  feed:'12%,85%{transform:none}38%,55%{transform:translateY(-17px)}',
  click:'0%,95%,100%{transform:translate(10px,9px)}36%,63%{transform:none}47%{transform:translate(-3px,-2px) scale(.85)}',
  right:'42%{transform:translate(12px,6px)}',left:'48%{transform:translate(-12px,-6px)}',
  up:'47%{transform:translate(6px,-12px)}',down:'53%{transform:translateY(15px)}',
  scan:'0%,100%{transform:translate(6px,-2px)}33%{transform:translate(-29px,-15px)}65%{transform:translate(-18px,10px)}',
  pulse:'42%{transform:scale(1.14)}67%{transform:scale(.97)}',
  focus:'30%{transform:scale(.78)}57%{transform:scale(1.06)}',
  progress:'0%,100%{transform:scale(.36)}56%,74%{transform:scale(1)}',
  adjust:'42%{transform:translate(-7px,-3.5px)}68%{transform:translate(5px,2.5px)}',
  fan:'44%{transform:translate(12px,-11px) rotate(4deg)}',
  dim:'38%{opacity:.25}72%{opacity:1}',
  spark:'0%,72%,100%{opacity:1;transform:none}22%{opacity:.15;transform:scale(.55)}45%{opacity:1;transform:scale(1.23) rotate(8deg)}',
  beam:'0%,61%,100%{opacity:.3}32%{opacity:1;transform:translateX(13px) scale(1.12)}',
  aim:'0%,90%,100%{transform:none}30%{transform:translate(20px,-12px);opacity:.45}51%{transform:translate(-2px,1px)}',
  needle:'32%{transform:rotate(-43deg)}62%{transform:rotate(9deg)}',
  write:'15%{transform:translate(-6px,-5px)}23%{transform:translate(0,1px)}32%{transform:translate(6px,-4px)}48%{transform:translate(15px,6px)}72%{transform:translate(9px,-5px)}',
  ring:'10%,50%{transform:none}20%,40%{transform:rotate(-9deg)}30%{transform:rotate(9deg)}',
  talk:'25%,65%{transform:none}42%{transform:translateY(-5px) scale(1.08)}',
  wave:'50%{transform:skewY(5deg)}',
  orbit:'40%{transform:rotate(14deg)}80%{transform:rotate(-4deg)}',
  spin:'0%{transform:rotate(0)}100%{transform:rotate(360deg)}',
  roll:'48%{transform:translate(21px,10.5px)}',
  insert:'35%,54%{transform:translateY(9px)}',
  unlock:'27%,60%{transform:translate(5px,-10px) rotate(12deg)}',
  grow:'0%,100%{transform:scaleY(.67)}56%,72%{transform:scaleY(1)}',
  blink:'0%,32%,40%,78%,86%,100%{transform:none}36%,82%{transform:scaleY(.13)}',
  audio:'0%,40%,80%,100%{transform:scaleY(.52)}20%,62%{transform:scaleY(1.09)}',
  read:'0%,100%{transform:translateY(-18px)}52%{transform:translateY(18px)}',
  ink:'0%,100%{stroke-dashoffset:0}22%{stroke-dashoffset:1;opacity:.2}60%{stroke-dashoffset:0;opacity:1}'
};
export const blue='#1468f6';
function shade(hex, amount, target){
  return '#'+hex.slice(1).match(/../g).map(h=>Math.round(parseInt(h,16)*(1-amount)+target*amount).toString(16).padStart(2,'0')).join('');
}
export function renderSVG(original, item, animated=true, accent=blue, variant='line'){
  if(!/^#[0-9a-f]{6}$/i.test(accent)) throw Error('色は6桁のHEXで指定してください');
  const palette = {'#1468f6':accent,'#0547c2':shade(accent,.27,0),'#deeaff':shade(accent,.85,255),'#accbff':shade(accent,.64,255)};
  let svg=accent.toLowerCase()===blue ? original : original.replace(/#1468f6|#0547c2|#deeaff|#accbff/gi,h=>palette[h.toLowerCase()]);
  svg=svg.replace('<svg ', '<svg role="img" aria-label="'+item.name+'" ');
  const line=variant==='line';
  if(!line&&variant!=='single')throw Error('表示形式を確認してください');
  const finish=s=>line?s.replace(/^(<svg [^>]+>)([\s\S]*)<\/svg>/,(_,tag,art)=>tag+conveyor(art,item.id,animated,accent,palette['#0547c2'],palette['#deeaff'])+'</svg>'):s;
  if(!animated) return finish(svg.replace(/ data-motion="[a-z]+"/g,''));
  const prefix='revc'+item.id+(line?'line':'single')+'v2';
  let index=0;
  const period=6.8+(Number(item.id)*7%19)/5;
  const css=[];
  svg=svg.replace(/<g data-motion="([a-z]+)">([\s\S]*?)<\/g>/g,(_,name,body)=>{
    if(!Object.hasOwn(frames,name)) throw Error(name);
    const cls=prefix+'p'+index;
    const duration=line?cycle(item.id)*(name==='spin'?4:1):name==='spin'?22:name==='audio'?4.5:period;
    const phase=line ? ({click:.19,ink:.01,grow:.03,write:.23,send:.25,fly:.42,drop:.44,pop:.81,feed:.04}[name]??.04) : 0;
    const delay=(line?(phase*duration-index*.38+2*duration)%duration:(index*.56+Number(item.id)*.31)%duration).toFixed(2);
    index++;
    const anchor=({grow:'center bottom',needle:'left bottom',ring:'center top',progress:'left center',wave:'left center'})[name]||'center';
    if(name==='ink') body=body.replaceAll('<path ','<path pathLength="1" stroke-dasharray="1 1" ');
    let motion=frames[name];
    if(line&&name==='fly')motion='0%,10%{opacity:0;transform:translate(-58px,58px) scale(.16)}30%{opacity:1;transform:translate(-27px,20px) scale(.86)}57%{opacity:1;transform:none}75%{opacity:1;transform:translate(36px,-8px)}97%,100%{opacity:0;transform:translate(106px,-30px) scale(.84)}';
    // 自動配信では、プリンターの投入口と排出口を固定し、紙面の奥行き方向に送る。
    if(line&&item.key==='24-send'&&name==='feed'){
      const papers=body.split(/(?=<path )/);
      const axis=(suffix,x,y,matrix,inverse,paths,keys)=>{
        const key=cls+suffix;
        css.push('@keyframes '+key+'{'+keys+'}.'+key+'{animation:'+key+' '+duration.toFixed(1)+'s ease-in-out infinite}');
        return '<g transform="translate('+x+' '+y+') matrix('+matrix+')"><g class="'+key+'"><g transform="matrix('+inverse+') translate('+(-x)+' '+(-y)+')">'+paths.join('')+'</g></g></g>';
      };
      return axis('out',401,220.5,'1 -.5 1 1.02174 0 0','.671429 .328571 -.657142 .657142 0 0',papers.slice(0,5),'0%,32%{transform:scaleY(.08)}61%,78%{opacity:1;transform:scaleY(1)}96%,100%{opacity:0;transform:translateY(27px)}0%{opacity:0}25%{opacity:1}')+
        axis('in',270,121,'1 .5 .2 -1 0 0','.909091 .454545 .181818 -.909091 0 0',papers.slice(5),'0%,100%{transform:scaleY(1)}40%,68%{transform:scaleY(.08)}');
    }
    if(line&&name==='drop')motion='0%,62%,100%{opacity:0;transform:translateY(-28px)}18%{opacity:1}44%{opacity:1;transform:translateY(12px)}58%{opacity:0;transform:translateY(36px) scale(.5)}';
    css.push('@keyframes '+cls+'{'+motion+'}.'+cls+'{transform-box:fill-box;transform-origin:'+anchor+';animation:'+cls+' '+duration.toFixed(2)+'s '+(name==='spin'?'linear':'ease-in-out')+' -'+delay+'s infinite}');
    return '<g class="'+cls+'">'+body+'</g>';
  });
  if(!index) throw Error('動きが未指定 '+item.key);
  return finish(svg.replace('420">','420"><style>@media (prefers-reduced-motion:no-preference){'+css.join('')+'}</style>'));
}
