// 前面を回る搬送路。上面の軸を元絵と同じ 2:1 にそろえる。
const white='#ffffff', metal='#dce4ef', pale='#ecf1f8', steel='#a5b4ca', edge='#6e7f99', ink='#34435d';
const group=(x,y,s)=>'<g transform="translate('+x+' '+y+')">'+s+'</g>';
const path=(d,f='none',s=edge,w=1.25)=>'<path d="M'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const oval=(x,y,rx,ry,f,s='none',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const tile=(r,h,f=white,l=pale,rh=metal,s=edge)=>path(-r+' 0L0 '+r/2+' '+r+' 0v'+h+'L0 '+(r/2+h)+' '+(-r)+' '+h+'Z',l,s)+path('0 '+r/2+'l'+r+' '+(-r/2)+'v'+h+'l-'+r+' '+r/2+'Z',rh,s)+path(-r+' 0L0 '+(-r/2)+' '+r+' 0 0 '+r/2+'Z',f,s);
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const bins=[
  'coin route person gift web form gift check',
  'target web movie web person coin person chip',
  'book check web form mail mail person mail',
  'movie movie movie movie movie ticket mail movie',
  'person calendar bell mail form star clock check',
  'coin parcel gift card coin card form coin',
  'key book movie book form check mail star',
  'web person coin bars coin ticket movie bars',
  'calendar mail movie ticket ticket book clock gift',
  'web route chip bars mail chip mail check',
  'web mail web audio web chip ticket bars',
  'parcel card calendar key bars book calendar star'
].join(' ').split(' ');

// 入力は薄い原稿、出力は施策ごとの完成品。小さい表示でも輪郭が残る形にする。
function cargo(type,b,d,a){
  const line=(p,w=2)=>path(p,'none',white,w);
  const mark={
    movie:path('-4 -8L8 -2 -4 2Z',white,white),
    mail:path('-16 -14L0 5 16 2','none',white,1.8)+line('-16 4L-6 -2M16 19L5 4',1.3),
    ticket:line('5 -5V-2M5 1V4M5 7V9M-11 -6L-2 -1M-11 -1L-5 2'),
    web:line('-12 -8L12 4M-12 -3L1 3M-12 2L-4 6'),
    form:line('-11 -9L3 -2M-11 -4L10 6M-11 1L-3 5'),
    check:line('-10 -4L-3 5 10 -3',3.5),
    calendar:line('-11 -8L11 3M-6 -12v5M6 -6v5M-6 -2v1M0 1v1M6 4v1M-6 3v1M0 6v1',2.4),
    key:oval(-5,-5,4,5,'none',white,2)+line('-1 -3L10 3v4M6 1v3'),
    book:line('-9 -13v17M-4 -6L10 1M-4 -1L6 4'),
    card:line('-15 -8L15 7',4)+line('-11 2L-6 4'),
    audio:line('-11 -7v3M-6 -9v11M0 -10v17M6 -4v12M11 2v6',2.5),
    route:line('-12 0L-6 3V-6L6 0V7L12 10'),
    chip:line('-9 -11V2L8 10V-3Z M-4 -4L3 0V4L-4 0Z'),
    person:oval(0,-5,4.1,5,white)+path('-9 0Q-6 -6 2 0Q9 4 9 10Z',white,white),
    bell:path('-9 1Q-7 1 -6 -5Q-3 -14 4 -5L9 10Z',white,white)+line('-1 8L2 10'),
    target:oval(0,0,9,10,'none',white,1.8)+oval(0,0,4,5,white),
    clock:oval(0,0,10,11,'none',white,2)+line('0 -7V0L6 5'),
    star:path('0 -11L3 -3 11 2 5 4 6 12 0 6 -7 6 -5 0 -11 -8 -3 -5Z',white,white)
  };
  if(type==='blank')return group(0,-6,tile(25,5,white,pale,metal,edge)+path('-14 0l10 -5M-9 2l12 -6M-4 5l10 -5', 'none',steel,2)+path('2 7l11 -5','none',b,2.4));
  if(type==='coin')return many(4,i=>group(0,-5-i*5,path('-19 0v5a19 9 0 0 0 38 0v-5',i===3?b:a,d)+oval(0,0,19,9,i===3?b:white,d)))+group(0,-20,line('-8 -1L0 0 1 -4M0 0L6 3M-2 3L6 -1M1 5L9 1',1.65));
  if(type==='gift'||type==='parcel')return group(0,-25,tile(26,24,a,white,metal,d)+path('-16 5l6 3v24l-6 -3ZM16 5l-6 3v24l6 -3Z',b,b)+path('-13 -6L13 6M-13 6L13 -6','none',b,4)+(type==='gift'?path('0 0C-24 -18 -9 -17 0 0C9 -17 24 -18 0 0',white,b,2.4):''));
  if(type==='bars')return many(3,i=>group(-12+i*12,-10-i*9,tile(10,10+i*9,i===2?b:white,i===2?b:a,i===2?d:steel,d)));
  if(!mark[type])throw Error('搬送物の指定がありません');
  return group(0,-14,path('-17 -18L-10 -21 23 -5V18L17 21Z',a,d)+path('-17 -18L17 -1V21L-17 4Z',b,d)+mark[type]);
}

export const cycle=id=>5.2+(Number(id)%6)*.2;
export function conveyor(content,id,animated,b,d,a){
  const n=Number(id),prefix='revLine'+id+'_',css=[];
  const seconds=cycle(id);
  const move=(key,frames,body)=>{
    const hidden=key==='paper'||key==='pickup'||key.startsWith('sensor');
    if(!animated)return hidden?'':body;
    const cls=prefix+key;
    css.push('@keyframes '+cls+'{'+frames+'}.'+cls+'{animation:'+cls+' '+seconds.toFixed(1)+'s cubic-bezier(.45,0,.23,1) infinite}');
    return '<g class="'+cls+'"'+(hidden?' opacity="0"':'')+'>'+body+'</g>';
  };
  const lit='0%,46%,100%{opacity:.16}57%,87%{opacity:1}';
  const points=[[58,225],[180,286],[302,347],[424,286],[546,225]];
  const at=(k,s)=>group(...points[k],s);
  let rail='',back='',front='',loads='';
  // 各工程で同時に一コマ送り、検知後にプレスを下ろしてから排出する。
  const shadow=path('22 246L302 386 582 246','none','#dfe6f1',11);
  rail+=path('24 225L302 364 580 225V244L302 383 24 244Z',metal,ink,1.5);
  rail+=path('24 225L302 364V383L24 244Z',pale,edge);
  rail+=path('24 225L58 208 302 330 546 208 580 225 302 364Z',white,ink,1.5);
  rail+=path('29 225L58 211 302 333 546 211 575 225 302 361Z',metal,steel);
  for(const dir of [1,-1]){
    // 独立した左右のローラーと、送りに同期する歯付きベルト。
    const side=dir===1?'in':'out';
    const sideGroup=s=>'<g transform="translate('+(dir===1?58:546)+' 225) scale('+dir+' 1)">'+s+'</g>';
    rail+=sideGroup(many(23,i=>group(10.167*(i+1),5.0835*(i+1),path('-14 7L14 -7','none',steel,4.4)+path('-14 6L14 -8','none',white,2.9)))+
      many(8,i=>group(2+33*i,27+16.5*i,oval(0,0,5.4,6.3,white,edge,1.2)+oval(0,0,2.3,2.9,steel)))+
      path('-27 16L244 151.5','none',edge,1.4));
    rail+=sideGroup(move('belt'+side,'0%{stroke-dashoffset:0}47%,100%{stroke-dashoffset:'+(-dir*120)+'}',
      '<path d="M-12 12L228 132" pathLength="240" stroke="'+b+'" stroke-width="2.8" stroke-dasharray="6 14" fill="none"/>'));
    // 光電センサー。搬送物の前後で柱を描き分ける。
    const k=dir===1?1:3;
    back+=at(k,group(17*dir,-53,tile(8,45,white,pale,metal)+path('0 5v30','none',b,2.5)));
    front+=at(k,group(-17*dir,-36,tile(8,45,white,pale,metal)+path('0 8v23','none',edge,2)+oval(0,33,2,2,b)));
    front+=at(k,move('sensor'+side,'0%,46%,84%,100%{opacity:0}55%,70%{opacity:.52;transform:translateY(0)}80%{opacity:0;transform:translateY(10px)}',
      '<g opacity="0.65">'+path((-16*dir)+' -33l'+(32*dir)+' -16v40l'+(-32*dir)+' 16Z',a,b,1.6)+'</g>'));
    front+=at(k,'<g transform="scale('+dir+' 1)">'+path('-24 -39L11 -56 24 -50V-43L-11 -26 -24 -32Z',metal,ink)+path('-24 -39L11 -56 24 -50 -11 -33Z',white,edge)+path('-24 -39L-11 -33V-26L-24 -32Z',pale,edge)+move('light'+side,lit,path('-7 -31L19 -44','none',b,3.4))+'</g>');
  }
  // 入口は紙のストックを一段ずつ送り、出口でピックアップする。
  const magazine=group(0,-61,tile(31,10,white,pale,metal,ink)+path('-24 17L-8 25','none',b,2.8)+path('10 23l12 -6','none',edge,2));
  back+=at(0,group(-21,-54,tile(8,50,white,metal,pale))+group(19,-65,tile(8,50,white,pale,metal)));
  front+=at(0,magazine+move('sheets','0%,22%,100%{transform:none}39%,75%{transform:translateY(4px)}',
    many(3,i=>group(0,-65-5*i,tile(24,4,white,pale,metal,edge)))+path('-12 -76l11 -5M-6 -73l13 -6M0 -70l10 -5','none',steel,2)));
  back+=at(4,group(-20,-93,tile(9,78,white,pale,metal))+path('-20 -79v58','none',steel,2.5));
  const grip=move('grip','0%,100%{transform:translateY(0)}28%,59%{transform:translateY(-34px)}86%{transform:translateY(0)}',
    group(0,-67,tile(21,6,white,pale,metal,ink)+path('-20 7v30l7 4M20 7v30l-7 4','none',ink,3.4)+path('-19 37l6 3M19 37l-6 3','none',b,3.4)));
  front+=at(4,group(0,-105,move('arm','0%,100%{transform:none}28%,59%{transform:scaleY(.18)}86%{transform:none}',path('-5 0v41h10V0Z',metal,edge)))+grip+
    group(-9,-108,tile(25,10,white,pale,metal,ink)+move('ready',lit,path('-18 14l11 6','none',b,2.8))));
  const raw=cargo('blank',b,d,a),finished=cargo(bins[n-1],b,d,a);
  const tray='<g opacity=".32">'+oval(0,4,31,14,ink)+'</g>'+group(0,-3,tile(30,4,white,steel,metal,edge));
  // 入出庫の瞬間だけ持ち上げる。境界では隣のコマと全く同じ姿に戻る。
  const parcel=s=>tray+group(0,-4,s);
  loads+=at(0,move('supply','0%,24%{opacity:0;transform:translateY(-38px)}49%,100%{opacity:1;transform:translateY(0)}',parcel(raw)));
  for(let k=1;k<=4;k++){
    const part=k===2?move('paper','0%,70%{opacity:1}73%,100%{opacity:0}',raw)+move('product','0%,71%{opacity:0;transform:scaleY(.18)}76%{opacity:1;transform:scaleY(.18)}96%,100%{opacity:1;transform:none}',finished):k===1?raw:finished;
    loads+=at(k,move('step'+k,'0%{transform:translate(-122px,'+(k<=2?'-61':'61')+'px)}47%,100%{transform:translate(0,0)}',parcel(part)));
  }
  if(animated)loads+=at(4,move('pickup','0%{opacity:1;transform:translateY(0)}28%,100%{opacity:0;transform:translateY(-34px)}',parcel(finished)));
  // スタンプ機のガイド、油圧シリンダー、ヘッド、状態灯。
  back+=at(2,group(0,-115,tile(13,78,white,pale,metal))+path('0 -101V-55','none',edge,4));
  const shaft=move('shaft','0%,51%,96%,100%{transform:scaleY(1)}69%,76%{transform:scaleY(2.28)}',
    path('-8 0V31Q0 37 8 31V0',metal,edge)+path('-4 2V30','none',white,3)+path('5 3V29','none',steel,1.6));
  const press=move('press','0%,51%,96%,100%{transform:translateY(0)}69%,76%{transform:translateY(39px)}',
    group(0,-66,tile(34,12,white,pale,metal,ink)+path('-32 8L0 24 32 8','none',b,3.3))+oval(0,-65,10,5,metal,edge));
  front+=at(2,group(0,-96,shaft)+press+group(0,-110,tile(29,17,white,pale,metal,ink)+path('-21 17L-9 23','none',edge,2.4)+move('lamp',lit,path('6 20l15 -7','none',b,3.6))+oval(0,0,10,5,a,d)));
  const styles=animated?'<style>@media (prefers-reduced-motion:no-preference){'+css.join('')+'}</style>':'';
  const links=many(2,i=>'<g transform="translate('+(i?604:0)+' 0) scale('+(i?-1:1)+' 1)">'+
    path('58 208L107 183 300 280 300 329Z',pale,edge)+
    path('72 208L106 191 298 287 298 321Z',metal,steel)+many(7,j=>group(81+14*j,208+7*j,path('0 0l13 -6.5','none',edge,1.5)))+'</g>');
  return styles+links+'<g transform="translate(35 0) scale(.86)">'+content+'</g>'+shadow+rail+back+loads+front;
}
