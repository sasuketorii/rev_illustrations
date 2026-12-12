import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {baseURL,cardURL,categoryOf,categories,filePath} from './src/catalog.js';
import {renderSVG} from './src/motion.js';

const license=baseURL+'LICENSE.txt';
const repo='https://github.com/sasuketorii/rev_illustrations';
const creator={'@type':'Organization',name:'REV-C',url:'https://company.rev-c.com/'};
const styles={single:'シーン別',line:'生産ライン付き'};
const summary='ファネル設計、広告運用、講座販売に使えるアイソメトリックイラスト集。Figma用の静止SVGと、CSSで繰り返し動くSVGを無料でコピーできます。';
const output=(name,data)=>writeFileSync('dist/'+name,data);
const url=(a,v,animated=false)=>new URL(filePath(a,v,animated),baseURL).href;
const description=(a,v)=>a.name+'（'+styles[v]+'）';
const section=a=>({id:a.key,name:a.name,category:categoryOf(a),description:a.desc,alt:a.alt,url:cardURL(a),keywords:a.kw.split(/\s+/),
  variants:Object.fromEntries(Object.keys(styles).map(v=>[v,{label:styles[v],figma:url(a,v),animated:url(a,v,true)}]))});
const asImage=(a,v)=>({
  '@type':'ImageObject','@id':url(a,v),name:description(a,v),description:a.alt,contentUrl:url(a,v),
  encodingFormat:'image/svg+xml',license,acquireLicensePage:baseURL+'#license',creator:{'@id':baseURL+'#creator'},
  creditText:'REV-C',copyrightNotice:'© 2026 REV-C Inc.'
});

export function publishCatalog(data){
  for(const dir of ['line','animated/single','animated/line'])mkdirSync('dist/'+dir,{recursive:true});
  for(const a of data){
    if(!/^\d{2}-[a-z0-9-]+$/.test(a.key))throw Error('素材IDが不正です');
    const src=readFileSync('illustrations/'+a.key+'.svg','utf8');
    for(const v of Object.keys(styles)){
      // 単体版は編集用の動作指定を残す。静止状態で描画され、配色変更にも使える。
      output(filePath(a,v).slice(1),v==='single'?src:renderSVG(src,a,false,undefined,v));
      output(filePath(a,v,true).slice(1),renderSVG(src,a,true,undefined,v));
    }
  }
  const items=data.map(section);
  output('catalog.json',JSON.stringify({name:'REV Illustrations',url:baseURL,description:summary,license:'MIT',licenseUrl:license,creator,source:repo,count:items.length,items},null,2)+'\n');
  const list=data.map((a,i)=>({'@type':'ListItem',position:i+1,item:{
    '@type':'CreativeWork','@id':cardURL(a),url:cardURL(a),name:a.name,description:a.desc,
    image:Object.keys(styles).map(v=>asImage(a,v))
  }}));
  const graph={'@context':'https://schema.org','@graph':[
    {...creator,'@id':baseURL+'#creator'},
    {'@type':'WebSite','@id':baseURL+'#site',url:baseURL,name:'REV Illustrations',publisher:{'@id':baseURL+'#creator'},inLanguage:'ja'},
    {'@type':'CollectionPage','@id':baseURL,url:baseURL,name:'REV Illustrations｜マーケティングの動くイラスト集',description:summary,
      inLanguage:'ja',isPartOf:{'@id':baseURL+'#site'},publisher:{'@id':baseURL+'#creator'},isAccessibleForFree:true,
      mainEntity:{'@type':'ItemList',numberOfItems:items.length,itemListElement:list}}
  ]};
  const images=items.flatMap(a=>Object.values(a.variants).map(v=>'    <image:image><image:loc>'+v.figma+'</image:loc></image:image>'));
  output('sitemap.xml',['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    '  <url>','    <loc>'+baseURL+'</loc>',...images,'  </url>','</urlset>',''].join('\n'));
  // 検索のための取得を許可。配信基盤の学習用クローラー制限はそのまま維持する。
  output('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+baseURL+'sitemap.xml\n');
  const intro=['# REV Illustrations','','> REV-C が公開する全'+data.length+'点のマーケティング素材。'+summary,'',
    '各素材にはシーン別（single、既定）と生産ライン付き（line）があります。色の変更とコピーは一覧で行えます。素材を紹介する場合は該当カードのURLを参照してください。','',
    'コードとイラストはMITライセンスです。配布時には著作権表示とライセンス文を含めてください。REV-Cの名称、商標、ロゴは対象外です。','',
    '## 利用方法とデータ','',
    '- [イラスト一覧]('+baseURL+')',
    '- [全素材の用途・キーワード・SVGへのリンク]('+baseURL+'catalog.json)',
    '- [全素材の説明]('+baseURL+'llms-full.txt)',
    '- [MITライセンス全文]('+license+')',
    '- [ソースコードとWebMCPの使い方]('+repo+')',
    '- [SVGと透過PNGの一括ダウンロード]('+repo+'/releases/latest)',''];
  const brief=[...intro],full=[...intro];
  for(const category of categories){
    const group=items.filter(a=>a.category===category);
    brief.push('## '+category,'');
    full.push('## '+category,'');
    for(const a of group){
      brief.push('- ['+a.name+']('+a.url+') — '+a.description);
      full.push('### ['+a.name+']('+a.url+')','',a.alt+'。'+a.description,'');
      for(const v of Object.values(a.variants))full.push('- '+v.label+'　[Figma用SVG]('+v.figma+') / [動くSVG]('+v.animated+')');
      full.push('');
    }
    brief.push('');
  }
  output('llms.txt',brief.join('\n'));
  output('llms-full.txt',full.join('\n'));
  return JSON.stringify(graph).replaceAll('<','\\u003c');
}
