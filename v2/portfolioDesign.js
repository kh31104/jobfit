// Original JOBFIT design system. One scene drives HTML preview, HTML/PDF print and editable PPTX.
export const THEMES={
 executive:{label:'비즈니스 · 정제된 네이비',primary:'#17365D',secondary:'#C39958',heading:'line',icon:'number'},
 editorial:{label:'마케팅 · 에디토리얼',primary:'#4B287C',secondary:'#D95039',heading:'label',icon:'dot'},
 technical:{label:'공학 · 기술 프로젝트',primary:'#164D58',secondary:'#62A8C1',heading:'number',icon:'number'},
 care:{label:'교육 · 보건 · 서비스',primary:'#205C4A',secondary:'#D89B59',heading:'line',icon:'dot'}
};
export const FONTS=['이사만루체','Gmarket Sans'];
export const HEADINGS={line:'라인형',label:'라벨형',number:'번호형'};
export const ICONS={number:'번호 마커',dot:'원형 마커',none:'마커 없음'};
const safeHex=(h,f)=>/^#[0-9a-f]{6}$/i.test(h||'')?h.toUpperCase():f;
const rgb=h=>h.match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16));
const mix=(a,b,t)=>'#'+rgb(a).map((n,i)=>Math.round(n+(rgb(b)[i]-n)*t).toString(16).padStart(2,'0')).join('').toUpperCase();
const lum=h=>rgb(h).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
export const onColor=h=>lum(h)>.179?'#111827':'#FFFFFF';
export function designSettings(d={}){
 const theme=THEMES[d.theme]?d.theme:'executive',t=THEMES[theme],primary=safeHex(d.color,t.primary),secondary=safeHex(d.secondary,t.secondary);
 return {theme,primary,secondary,navy:mix(primary,'#101827',.60),tint:mix(primary,'#FFFFFF',.92),soft:mix(secondary,'#FFFFFF',.91),ink:'#172335',muted:'#526175',line:mix(primary,'#FFFFFF',.78),accentText:lum(primary)<.19?primary:mix(primary,'#101827',.72),font:FONTS.includes(d.font)?d.font:'Gmarket Sans',heading:HEADINGS[d.headingStyle]?d.headingStyle:'line',icon:ICONS[d.iconStyle]?d.iconStyle:'number'};
}
const weight=c=>/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7ff]/.test(c)?1:(c===' '?.34:.60);
export function wrapText(text,maxUnits){
 const lines=[];let line='',n=0;
 const measure=s=>Array.from(s).reduce((a,c)=>a+weight(c),0);
 const flush=()=>{lines.push(line.trimEnd());line='';n=0};
 for(const token of String(text??'').match(/\n|[^\S\n]+|[^\s]+/g)||[]){
  if(token==='\n'){flush();continue}
  if(/^\s+$/.test(token)){if(line){line+=' ';n+=weight(' ')}continue}
  if(n+measure(token)>maxUnits&&line)flush();
  for(const ch of token){const w=weight(ch);if(n+w>maxUnits&&line)flush();line+=ch;n+=w}
 }
 if(line||!lines.length)flush();return lines;
}
function fitted(text,w,h,max,min=12){
 for(let size=max;size>=min;size--){const lines=wrapText(text,(w-8)/size);if(lines.length*size*1.22<=h-4)return {size,lines}}
 // Last-resort fit for unusually long validated input; never truncate student evidence.
 for(let size=min-1;size>=8;size--){const lines=wrapText(text,(w-8)/size);if(lines.length*size*1.22<=h-4)return {size,lines}}
 const size=8;return {size,lines:wrapText(text,(w-8)/size)};
}
export function portfolioScene(d,s,i){
 const p=designSettings(d),sh=[],total=d.plan.slides.length,cover=s.kind==='cover',kind=cover?'cover':s.kind==='overview'?'overview':s.layout==='comparison'?'comparison':s.layout==='evidence'?'evidence':'process';
 const rect=(x,y,w,h,fill,r=0)=>sh.push({type:'rect',x,y,w,h,fill,r});
 const text=(x,y,w,h,value,max,color=p.ink,bold=false,align='left',min=12)=>{if(!value)return;const f=fitted(value,w,h,max,min);sh.push({type:'text',x,y,w,h,lines:f.lines,size:f.size,color,bold,align,text:String(value)})};
 const footer=(dark=false)=>{rect(52,663,1176,1,dark?'#8593A6':p.line);text(52,675,1010,29,s.evidence||'JOBFIT INJE · CAREER PORTFOLIO',15,dark?'#E2E8F0':p.muted);text(1090,674,138,30,String(i+1).padStart(2,'0')+' / '+String(total).padStart(2,'0'),15,dark?'#FFFFFF':p.muted,true,'right')};
 const marker=(x,y,num,color=p.primary)=>{if(p.icon==='none')return 0;rect(x,y,34,34,color,17);if(p.icon==='number')text(x+2,y+4,30,25,String(num).padStart(2,'0'),14,onColor(color),true,'center');else rect(x+12,y+12,10,10,onColor(color),5);return 47};
 const card=(x,y,w,h,b,j,fill='#FFFFFF',bar=p.primary)=>{rect(x,y,w,h,fill,12);rect(x,y,5,h,bar,0);const off=marker(x+19,y+17,j+1,bar);text(x+19+off,y+15,w-38-off,35,b.heading,23,p.ink,true);text(x+19,y+60,w-38,h-71,b.text,22,p.ink,false,'left',13)};
 rect(0,0,1280,720,'#FFFFFF');
 const accent=p.primary;
 rect(60,55,1160,1,'#DCE3EB');
 text(60,27,850,24,'JOBFIT INJE   /   CAREER PORTFOLIO',14,p.muted,true);
 if(cover){
  rect(60,148,80,5,accent);
  const kv=d.keyVisual,hasKey=kv&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(kv.url)&&Number.isFinite(kv.width)&&Number.isFinite(kv.height)&&kv.width>0&&kv.height>0;
  if(hasKey){
   text(60,172,550,54,d.job,26,accent,true);
   text(60,246,550,180,s.title,46,p.ink,true,'left',24);
   text(60,437,550,79,s.subtitle,23,p.muted,false,'left',16);
   const scale=Math.min(580/kv.width,350/kv.height),w=kv.width*scale,h=kv.height*scale;
   rect(630,143,590,366,p.tint,4);
   sh.push({type:'image',x:635+(580-w)/2,y:151+(350-h)/2,w,h,url:kv.url,alt:'AI 생성 키비주얼 · 실제 증빙 아님'});
   text(630,515,590,22,'AI 생성 키비주얼 · 실제 증빙 아님',14,p.muted,false,'right');
  }else{
  text(60,172,1110,54,d.job,26,accent,true);
  text(60,244,1110,180,s.title,52,p.ink,true,'left',28);
  text(60,437,1080,79,s.subtitle,25,p.muted,false,'left',17);
  }
  const n=s.blocks.length,w=(1160-(n-1)*20)/n;
  s.blocks.forEach((b,j)=>{const x=60+j*(w+20);rect(x,542,w,2,accent);text(x,555,w,28,b.heading,18,accent,true);text(x,586,w,61,b.text,19,p.ink,false,'left',13)});
 }else{
  const label=kind==='overview'?'EXPERIENCE / OVERVIEW':kind==='comparison'?'EXPERIENCE / COMPARISON':kind==='evidence'?'EXPERIENCE / EVIDENCE':'EXPERIENCE / PROCESS';
  text(60,74,1160,26,label,15,accent,true);
  text(60,109,1160,85,s.title,39,p.ink,true,'left',22);
  text(60,196,1160,50,s.subtitle,20,p.muted,false,'left',14);
  const photo=kind==='overview'&&d.images?.[s.experienceId],n=s.blocks.length;
  if(photo&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo.url)&&photo.width>0&&photo.height>0){
   const scale=Math.min(510/photo.width,323/photo.height),w=photo.width*scale,h=photo.height*scale;
   rect(700,252,520,334,'#F3F6FA',4);
   sh.push({type:'image',x:705+(510-w)/2,y:257+(323-h)/2,w,h,url:photo.url});
   const bh=320/n;
   s.blocks.forEach((b,j)=>{const y=251+j*bh;rect(60,y+5,4,bh-13,accent);text(78,y,592,28,b.heading,19,accent,true);text(78,y+31,592,bh-34,b.text,19,p.ink,false,'left',13)});
  }else if(kind==='process'&&n>=3){
   const gap=25,w=(1160-(n-1)*gap)/n;
   s.blocks.forEach((b,j)=>{const x=60+j*(w+gap);rect(x,272,w,2,'#C8D3E2');text(x,286,w,55,String(j+1).padStart(2,'0'),38,accent,true);text(x,356,w,52,b.heading,25,p.ink,true,'left',17);text(x,420,w,139,b.text,22,p.ink,false,'left',14)});
  }else{
   const cols=n===1?1:2,rows=Math.ceil(n/cols),gap=28,w=(1160-gap*(cols-1))/cols,h=(316-gap*(rows-1))/rows;
   s.blocks.forEach((b,j)=>{const x=60+(j%cols)*(w+gap),y=252+Math.floor(j/cols)*(h+gap);rect(x,y,w,2,'#C8D3E2');text(x,y+15,w,34,b.heading,23,accent,true);text(x,y+53,w,h-55,b.text,22,p.ink,false,'left',13)});
  }
  if(s.insight){rect(60,594,1160,50,p.tint,3);text(75,605,1130,36,s.insight,20,p.ink,true,'left',14)}
 }
 footer();
 if(d.practice){rect(1003,22,225,30,'#FFF1D6',5);text(1010,27,211,22,'연습용 가상 경험',15,'#6B3C0A',true,'center')}
 return {width:1280,height:720,kind,font:p.font==='이사만루체'?'Gong Gothic':'Gmarket Sans TTF',shapes:sh};
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const SLIDE_CSS=`.jfSlideList{display:grid;gap:16px}.jfSlide{width:100%;aspect-ratio:16/9;position:relative;container-type:inline-size;overflow:hidden;box-sizing:border-box;background:white;box-shadow:0 8px 24px #10203020;border:1px solid #d6dce3;border-radius:5px}.jfSlide .jfShape{position:absolute;box-sizing:border-box}.jfSlide .jfText{font-size:calc(var(--sz)*1cqw/12.8);line-height:1.22;white-space:pre;letter-spacing:0;overflow:visible}.jfSlide[style]{font-family:var(--jf-font), 'Noto Sans CJK KR','Malgun Gothic',sans-serif}.jfSlide .jfText{font-family:inherit}.jfSlideList .jfSlide{margin:0}@media print{@page{size:13.333in 7.5in;margin:0}.jfSlideList{display:block}.jfSlide{width:13.333in;height:7.5in;border:0;border-radius:0;box-shadow:none;break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}.jfSlide:last-child{break-after:auto}}`;
export function fontCss(fontFiles=[]){
 return fontFiles.filter(f=>[400,700].includes(f.weight)&&/^data:(?:font\/[\w.+-]+|application\/[\w.+-]+);base64,[A-Za-z0-9+/=]+$/.test(f.url)).map(f=>`@font-face{font-family:JOBFIT-Uploaded;src:url("${f.url}");font-weight:${f.weight};font-display:block;}`).join('');
}
export function renderPortfolioSlides(d,fontFiles=[]){
 if(!d.plan?.slides?.length)return '';
 const font=fontFiles.length?'JOBFIT-Uploaded':designSettings(d).font==='이사만루체'?'Gong Gothic':'Gmarket Sans TTF';
 return d.plan.slides.map((s,i)=>{const sc=portfolioScene(d,s,i);return `<article class="jfSlide" data-layout="${sc.kind}" style="--jf-font:'${esc(font)}'">${sc.shapes.map(x=>{const pos=`left:${100*x.x/1280}%;top:${100*x.y/720}%;width:${100*x.w/1280}%;height:${100*x.h/720}%`;return x.type==='image'?`<img class="jfShape" alt="${esc(x.alt||'학생 제공 실제 증빙')}" src="${x.url}" style="${pos};object-fit:contain">`:x.type==='rect'?`<div class="jfShape" style="${pos};background:${x.fill};border-radius:${100*x.r/1280}cqw"></div>`:`<div class="jfShape jfText" style="${pos};--sz:${x.size};color:${x.color};font-weight:${x.bold?700:400};text-align:${x.align}">${esc(x.lines.join('\n'))}</div>`}).join('')}</article>`}).join('');
}
export function portfolioHtml(d,fontFiles=[],{printControls=false}={}){
 return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>JOBFIT 포트폴리오</title><style>'+fontCss(fontFiles)+SLIDE_CSS+'body{background:#edf1f5;margin:20px auto;padding:10px;max-width:1280px}.jfPrintTools{padding:12px;margin-bottom:12px;background:#fff;border-radius:8px;font:15px sans-serif}.jfPrintTools button{padding:8px 14px;cursor:pointer}@media print{.jfPrintTools{display:none!important}html,body{margin:0!important;padding:0!important;background:#fff;max-width:none}}</style></head><body>'+(printControls?'<aside class="jfPrintTools"><button type="button" id="jfPrintAgain">인쇄 / PDF로 저장</button><p>PC에서는 인쇄 대상에서 PDF로 저장을, 모바일에서는 공유 또는 인쇄 메뉴에서 PDF 저장을 선택하세요.</p></aside>':'')+'<main class="jfSlideList">'+renderPortfolioSlides(d,fontFiles)+'</main></body></html>';
}
export function downloadHtml(d,fontFiles=[]){
 const url=URL.createObjectURL(new Blob([portfolioHtml(d,fontFiles)],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='JOBFIT-portfolio'+(d.practice?'-practice':'')+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
