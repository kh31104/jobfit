// Font bytes are requested by fixed asset URL only; no student content is sent.
const local=name=>new URL('./fonts/portfolio/'+name+'.woff2',import.meta.url).href;
const pretendard='https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/static/woff2/Pretendard-';
const paper='https://cdn.jsdelivr.net/gh/Freesentation/paperlogy@8ef35f53b318c7ca914c52b1b382b9a8bad07a61/woff2/Paperlogy-';
export const FONT_SOURCES={
 'Noto Sans KR':[local('sans-regular'),local('sans-bold')],
 'Noto Sans CJK KR':[local('sans-regular'),local('sans-bold')],
 'Noto Serif KR':[local('serif-regular'),local('serif-bold')],
 'Pretendard':[pretendard+'Regular.woff2',pretendard+'Bold.woff2'],
 'Paperlogy':[paper+'4Regular.woff2',paper+'7Bold.woff2']
};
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
   return {weight,url:await dataUrl(new Blob([bytes],{type:'font/woff2'}))};
  })).catch(e=>{cache.delete(name);throw e});
  cache.set(name,task);
 }
 return cache.get(name);
}
