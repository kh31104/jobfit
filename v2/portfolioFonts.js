// Font bytes are requested by fixed asset URL only; no student content is sent.
const gong='https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_20-10@1.0/GongGothic';
const gmarket='https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/GmarketSans';
export const FONT_SOURCES={
 '이사만루체':[gong+'Medium.woff',gong+'Bold.woff'],
 'Gmarket Sans':[gmarket+'Medium.woff',gmarket+'Bold.woff']
};
export const FONT_LINKS={'이사만루체':'https://noonnu.cc/font_page/463','Gmarket Sans':'https://noonnu.cc/font_page/366'};
const cache=new Map();
export function dataUrl(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=reject;r.readAsDataURL(blob)})}
export function loadPortfolioFonts(name){
 if(!FONT_SOURCES[name])return Promise.resolve([]);
 if(!cache.has(name)){
  const task=Promise.all(FONT_SOURCES[name].map(async(url,i)=>{
   const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error('글꼴 다운로드 실패');
   const bytes=await response.arrayBuffer();
   if(bytes.byteLength>15*1024*1024)throw Error('글꼴 파일이 너무 큽니다.');
   const weight=i?700:400;
   const face=new FontFace('JOBFIT-Verify',bytes,{weight:String(weight)});
   await face.load();
   return {weight,url:await dataUrl(new Blob([bytes],{type:'font/woff'}))};
  })).catch(e=>{cache.delete(name);throw e});
  cache.set(name,task);
 }
 return cache.get(name);
}
