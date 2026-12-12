import {publishCatalog} from './discovery.mjs';
import {existsSync,mkdirSync,copyFileSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {categoryOf} from './src/catalog.js';
const catalog=JSON.parse(readFileSync('src/catalog.json'));
mkdirSync('dist/illustrations',{recursive:true});
for(const file of ['share.png','brand.svg','mark.svg','app.js','conveyor.js','motion.js','scenes.js','catalog.js','webmcp.js','style.css','_headers'])copyFileSync('src/'+file,'dist/'+file);
copyFileSync('LICENSE','dist/LICENSE.txt');
writeFileSync('dist/data.js','export const catalog='+JSON.stringify(catalog)+';\n');
const icon=d=>'<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+d+'"/></svg>';
const figma=icon('M12 2H8.7a3.35 3.35 0 1 0 0 6.7H12V2h3.3a3.35 3.35 0 0 1 0 6.7H12v6.6H8.7a3.3 3.3 0 0 1 0-6.6M12 15.3v3.35a3.35 3.35 0 1 1-3.35-3.35M12 12a3.35 3.35 0 1 0 6.7 0 3.35 3.35 0 0 0-6.7 0');
const code=icon('m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18');
const download=icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const graph=publishCatalog(catalog);
const cards=catalog.map(a=>{
  return `<article id="${a.key}"><div class="art"><picture><source srcset="/illustrations/${a.key}.svg" data-line-src="/line/${a.key}.svg"><img loading="lazy" width="600" height="420" alt="${esc(a.alt)}" src="/illustrations/${a.key}.svg"></picture><a class="no" href="#${a.key}" aria-label="${esc(a.name)}へのリンク">FIG. ${a.id}</a><button class="save" data-copy="download" aria-label="${esc(a.name)}のSVGを保存" title="静止SVGを保存">${download}</button></div>
  <div class="details"><h2>${esc(a.name)}</h2><span>${esc(categoryOf(a))}</span></div>
  <p>${esc(a.desc)}</p><div class="actions"><button data-copy="figma">${figma}Figma用にコピー</button><button data-copy="code">${code}コードをコピー</button></div></article>`;
});
writeFileSync('dist/index.html',readFileSync('src/index.html','utf8').replace('<!--構造化データ-->',()=>'<script type="application/ld+json">'+graph+'</script>').replace('<!--一覧-->',cards.join('\n')));
writeFileSync('dist/404.html','<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="robots" content="noindex"><title>ページが見つかりません</title><a href="/">イラスト一覧へ戻る</a></html>');
if(readdirSync('dist/illustrations').length!==catalog.length)throw Error('出力先に不要なファイルがあります');
console.log('イラスト数',cards.length);

// IndexNowの公開確認ファイルはデプロイ時にだけ作成する。
const indexNow=process.env.INDEXNOW_KEY || (existsSync(".deployment/indexnow") ? readFileSync(".deployment/indexnow","utf8").trim() : "");
if(indexNow){
  if(!/^[a-f0-9]{32}$/i.test(indexNow))throw Error('IndexNowの公開確認用文字列が不正です');
  writeFileSync('dist/'+indexNow+'.txt',indexNow);
}

// 他サイトや公開リポジトリへ所有権情報を持ち出さない。
if(existsSync('.deployment')){
  for(const file of readdirSync('.deployment')){
    if(!/^google[a-f0-9]{16}\.html$/.test(file))continue;
    const body=readFileSync('.deployment/'+file,'utf8');
    if(body.trim()!=='google-site-verification: '+file)throw Error('確認用ファイルの形式が不正です');
    writeFileSync('dist/'+file,body);
  }
}
