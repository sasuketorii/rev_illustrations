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
    assert.deepEqual(still.match(/ d="[^"]+"/g),animated.match(/ d="[^"]+"/g));
    tracks.add([...src.matchAll(/data-motion="(\w+)"/g)].map(m=>m[1]).join(' '));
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
    const src=raw(a),line=renderSVG(src,a),still=renderSVG(src,a,false);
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
