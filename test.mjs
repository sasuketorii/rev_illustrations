import {readFileSync,readdirSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSVG} from './src/motion.js';
import {makeTools} from './src/webmcp.js';
import {search,categories,topics} from './src/catalog.js';

const data=JSON.parse(readFileSync('src/catalog.json'));
const raw=a=>readFileSync('illustrations/'+a.key+'.svg','utf8');
const [find,get]=makeTools(data,raw);
test('96点の識別子、カテゴリ、検索',()=>{
  assert.equal(data.length,96);
  assert.equal(readdirSync('illustrations').length,data.length);
  assert.equal(new Set(data.map(a=>a.key)).size,data.length);
  for(const c of categories)assert.equal(search(data,'',0,c).length,8);
  assert.equal(topics.slice(1).reduce((n,_,i)=>n+search(data,'',i+1).length,0),96);
  assert.deepEqual(search(data,'広告疲れ').map(a=>a.key),['73-fatigue']);
  assert.equal(search(data,'ＲＯＡＳ')[0].id,'60');
});
test('単体版の静止画とアニメーションのパスは同一で、全点の動きの組み合わせが異なる',()=>{
  const tracks=new Set();
  for(const [i,a] of data.entries()){
    assert.equal(+a.id,i+1);
    assert.match(a.key,/^\d\d-[a-z0-9-]+$/);
    const src=raw(a);
    assert.doesNotMatch(src,/<(?:script|image|foreignObject)|\son\w+=|href=|NaN|undefined|Infinity/i);
    const animated=renderSVG(src,a,true,undefined,'single'),still=renderSVG(src,a,false,undefined,'single');
    assert.match(animated,/@media \(prefers-reduced-motion:no-preference\)/);
    assert.match(animated,/@keyframes .*infinite/);
    assert.doesNotMatch(still,/<style|@keyframes|data-motion/);
    const lines=s=>s.match(/ d="[^"]+"/g);
    // 封筒のみ、次の段の上に載るよう描画順を入れ替える。
    if(a.key==='22-sequence') assert.deepEqual(lines(still).sort(),lines(animated).sort());
    else assert.deepEqual(lines(still),lines(animated));
    assert.equal(animated,renderSVG(src,a));
    assert.doesNotMatch(animated,/revLine|data-motion|undefined|NaN|Infinity/);
    const keys=[...animated.matchAll(/@keyframes [^{]+(\{(?:[^{}]|\{[^{}]*\})*\})/g)].map(m=>m[1]);
    assert.ok(keys.length>=2,a.key);
    tracks.add(keys.join(' '));
    assert.match(renderSVG(src,a,true,'#FF6600'),/#FF6600/);
  }
  assert.equal(tracks.size,data.length);
});
test('WebMCPで全点の検索と両形式の取得ができる',async()=>{
  for(let i=0;i<data.length;i+=24){
    const r=await find.execute({limit:24,offset:i});
    assert.equal(r.total,96);
    for(const {id} of r.items){
      for(const variant of ['line','single']) for(const format of ['animated','figma']){
        const res=await get.execute({id,format,color:'#8b45e2',variant});
        assert.equal(res.svg.includes('scale(.86)'),variant==='line');
        assert.equal(res.svg.includes('<style>'),format==='animated');
        assert.ok(res.svg.includes('#8b45e2'));
      }
    }
  }
});
test('カタログ外の取得、範囲外の値、未知の引数を拒否',async()=>{
  for(const input of [{limit:999},{limit:1.5},{offset:-1},{query:'A'.repeat(101)},{test:1}])await assert.rejects(find.execute(input));
  for(const input of [{id:'../file'},{color:'red'},{format:'script'},{variant:'invalid'},{id:null},{url:'other'}])await assert.rejects(get.execute({id:'01',format:'figma',...input}));
});

test('全96点の各搬送工程が同一周期で動き、静止版にはアニメーションが残らない',()=>{
  for(const a of data){
    const src=raw(a),line=renderSVG(src,a,true,undefined,'line'),still=renderSVG(src,a,false,undefined,'line');
    const prefix='revLine'+a.id+'_';
    const tracks=[...line.matchAll(/animation:(revLine\d+_\w+) ([.\d]+)s [^;{}]*infinite/g)];
    assert.equal(new Set(tracks.map(m=>m[2])).size,1);
    for(const key of ['sheets','supply','step1','step2','step3','step4','press','shaft','paper','product','sensorin','sensorout','grip','pickup']){
      assert.equal(tracks.filter(m=>m[1]===prefix+key).length,1);
      assert.ok(line.includes('class="'+prefix+key+'"'));
    }
    assert.match(still,/scale\(\.86\)/);
    assert.doesNotMatch(still,/<style|@keyframes|data-motion|class=|opacity="0"/);
    for(const svg of [line,still]){
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
      assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|href=|data-motion/);
    }
    assert.doesNotMatch(renderSVG(src,a,true,'#ea5420'),/#1468f6/i);
  }
});

test('公開HTML、画像サイトマップ、AI向けカタログが全96点で一致する',async()=>{
  const {execFileSync}=await import('node:child_process');
  execFileSync(process.execPath,['build.mjs']);
  const read=f=>readFileSync('dist/'+f,'utf8');
  const html=read('index.html'),xml=read('sitemap.xml'),docs=read('llms.txt'),full=read('llms-full.txt');
  const base='https://illustration.rev-c.com/';
  assert.ok(html.includes('<link rel="canonical" href="'+base+'">'));
  assert.ok(!html.includes('noindex'));
  assert.ok(read('robots.txt').includes('Sitemap: '+base+'sitemap.xml'));
  assert.equal((xml.match(/<loc>/g)||[]).length,1);
  assert.ok(xml.includes('<loc>'+base+'</loc>'));
  const listed=[...xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>m[1]);
  assert.equal(new Set(listed).size,192);
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
  const list=graph['@graph'].find(g=>g['@type']==='CollectionPage').mainEntity;
  const ai=JSON.parse(read('catalog.json'));
  assert.equal(list.numberOfItems,96);
  assert.equal(ai.items.length,96);
  assert.equal(new Set(data.map(a=>a.alt)).size,96);
  for(const [i,a] of data.entries()){
    const card=html.split('<article id="'+a.key+'">')[1].split('</article>')[0];
    assert.ok(card.includes('alt="'+a.alt+'"')&&card.includes('href="#'+a.key+'"'));
    const target=base+'#'+a.key,entry=ai.items[i],linked=list.itemListElement[i].item;
    assert.equal(entry.url,target);
    assert.equal(linked.url,target);
    assert.equal(linked.image.length,2);
    assert.ok(docs.includes(']('+target+')')&&full.includes(']('+target+')'));
    for(const v of Object.values(entry.variants)){
      assert.ok(listed.includes(v.figma));
      assert.ok(linked.image.some(m=>m.contentUrl===v.figma&&m.license===base+'LICENSE.txt'));
      assert.ok(card.includes(new URL(v.figma).pathname));
      assert.ok(full.includes(v.animated)&&full.includes(v.figma));
      assert.ok(read(v.animated.slice(base.length)).includes('infinite'));
      assert.ok(!read(v.figma.slice(base.length)).includes('infinite'));
    }
  }
  assert.ok(search(data,'紙飛行機').some(a=>a.key==='24-send'));
});

test('一覧とWebMCPはシーン別を最初に表示し、メールは送信後に二通が次の段へ進む',async()=>{
  const item=data[21],src=raw(item),html=readFileSync('dist/index.html','utf8');
  assert.match(html,/id="variant"[^>]*><option value="single"/);
  assert.equal((html.match(/<source srcset="\/illustrations\//g)||[]).length,96);
  const {svg,variant}=await get.execute({id:item.key,format:'animated'});
  assert.equal(variant,'single');
  assert.equal(svg,renderSVG(src,item));
  assert.equal(svg,readFileSync('dist/animated/single/22-sequence.svg','utf8'));
  assert.match(svg,/37%\{transform:translate\(124px,-102px\)/);
  assert.match(svg,/54%\{transform:translate\(88px,-11px\)/);
  assert.match(svg,/68%\{transform:translate\(88px,-11px\)/);
  assert.match(svg,/73%\{transform:translate\(-176px,22px\)/);
  assert.doesNotMatch(svg,/revLine/);
});
