import {search,categoryOf,cardURL} from './catalog.js';
import {renderSVG,blue} from './motion.js';

function check(input,keys){
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!keys.includes(k))) throw Error('入力を確認してください');
}
export function makeTools(data,load){
  return [
    {
      name:'search_illustrations',
      description:'REV Illustrationsの全素材を用途、番号、日本語、英語のキーワードで検索します。空欄で全件を順に取得できます。',
      annotations:{readOnlyHint:true},
      inputSchema:{type:'object',additionalProperties:false,properties:{query:{type:'string',maxLength:100},offset:{type:'integer',minimum:0,maximum:data.length},limit:{type:'integer',minimum:1,maximum:24}}},
      async execute(input={}){
        check(input,['query','offset','limit']);
        const {query='',offset=0,limit=12}=input;
        if(typeof query!=='string'||query.length>100||!Number.isInteger(offset)||offset<0||offset>data.length||!Number.isInteger(limit)||limit<1||limit>24) throw Error('検索条件が範囲外です');
        const list=search(data,query);
        return {total:list.length,items:list.slice(offset,offset+limit).map(a=>({id:a.key,name:a.name,url:cardURL(a),category:categoryOf(a),description:a.desc}))};
      }
    },
    {
      name:'get_illustration',
      description:'検索で取得したIDを使い、Figma用の静止SVGまたはHTML用のアニメーションSVGの文字列を返します。variant は single（シーン別、既定）または line（生産ライン付き）。クリップボードは変更しません。',
      annotations:{readOnlyHint:true},
      inputSchema:{type:'object',additionalProperties:false,required:['id','format'],properties:{variant:{type:'string',enum:['single','line']},id:{type:'string',maxLength:60,description:'例 24-send'},format:{type:'string',enum:['figma','animated']},color:{type:'string',pattern:'^#[a-fA-F0-9]{6}$'}}},
      async execute(input){
        check(input,['id','format','color','variant']);
        const {id,format,color=blue,variant='single'}=input;
        const a=data.find(x=>x.key===id||x.id===id);
        if(!a||!['single','line'].includes(variant)||!['figma','animated'].includes(format)||typeof color!=='string'||!/^#[\da-f]{6}$/i.test(color)) throw Error('ID、形式、色を確認してください');
        return {id:a.key,name:a.name,url:cardURL(a),format,color,variant,license:'MIT',licenseUrl:'https://illustration.rev-c.com/LICENSE.txt',svg:renderSVG(await load(a),a,format==='animated',color,variant)};
      }
    }
  ];
}
export function register(data,load){
  const api=document.modelContext?.registerTool ? document.modelContext : navigator.modelContext;
  if(!api?.registerTool) return;
  for(const tool of makeTools(data,load)){
    try{Promise.resolve(api.registerTool(tool)).catch(e=>console.warn('WebMCP',e.message))}
    catch(e){console.warn('WebMCP',e.message)}
  }
}
