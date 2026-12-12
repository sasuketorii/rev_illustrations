export const categories=["ファネル設計","広告運用","見込み客の獲得・育成","動画・ウェビナー","個別相談・成約","販売・決済","講座・受講サポート","効果測定・改善","講座のローンチ・常時販売","運用の見直し・自動化","SNS・集客経路","申込後のフォロー・継続"];
export const topics=['すべて','ファネル設計','広告運用','講座販売','効果測定・改善'];
const groups=[1,2,1,3,1,3,3,4,3,4,2,3];
const normalize=s=>s.normalize('NFKC').toLowerCase().trim();
export function search(data,query='',topic=0,category=''){
  const words=normalize(query).split(/\s+/);
  return data.filter((item,i)=>{
    const group=Math.floor(i/8);
    if(topic && groups[group]!==topic || category && category!==categories[group]) return false;
    const terms=normalize([item.name,item.desc,item.alt,item.kw,item.key,categories[group],topics[groups[group]]].join(' '));
    return words.every(term=>terms.includes(term));
  });
}
export const categoryOf=a=>categories[Math.floor((Number(a.id)-1)/8)];

export const baseURL='https://illustration.rev-c.com/';
export const cardURL=a=>baseURL+'#'+a.key;
export const filePath=(a,variant,animated=false)=>'/'+(animated?'animated/'+variant:variant==='line'?'line':'illustrations')+'/'+a.key+'.svg';
