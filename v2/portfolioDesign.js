// Original JOBFIT design system. One scene drives HTML preview, HTML/PDF print and editable PPTX.
export const THEMES={
 executive:{label:'비즈니스 · 정제된 네이비',primary:'#17365D',secondary:'#C39958',heading:'line',icon:'number'},
 editorial:{label:'마케팅 · 에디토리얼',primary:'#4B287C',secondary:'#D95039',heading:'label',icon:'dot'},
 technical:{label:'공학 · 기술 프로젝트',primary:'#164D58',secondary:'#62A8C1',heading:'number',icon:'number'},
 care:{label:'교육 · 보건 · 서비스',primary:'#205C4A',secondary:'#D89B59',heading:'line',icon:'dot'}
};
export const FONTS=['Noto Sans KR','Noto Sans CJK KR','Pretendard','Paperlogy','Gmarket Sans TTF','Noto Serif KR','맑은 고딕','Arial'];
export const HEADINGS={line:'라인형',label:'라벨형',number:'번호형'};
export const ICONS={number:'번호 마커',dot:'원형 마커',none:'마커 없음'};
const safeHex=(h,f)=>/^#[0-9a-f]{6}$/i.test(h||'')?h.toUpperCase():f;
const rgb=h=>h.match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16));
const mix=(a,b,t)=>'#'+rgb(a).map((n,i)=>Math.round(n+(rgb(b)[i]-n)*t).toString(16).padStart(2,'0')).join('').toUpperCase();
const lum=h=>rgb(h).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
export const onColor=h=>lum(h)>.179?'#111827':'#FFFFFF';
export function designSettings(d={}){
 const theme=THEMES[d.theme]?d.theme:'executive',t=THEMES[theme],primary=safeHex(d.color,t.primary),secondary=safeHex(d.secondary,t.secondary);
 return {theme,primary,secondary,navy:mix(primary,'#101827',.60),tint:mix(primary,'#FFFFFF',.92),soft:mix(secondary,'#FFFFFF',.91),ink:'#172335',muted:'#526175',line:mix(primary,'#FFFFFF',.78),accentText:lum(primary)<.19?primary:mix(primary,'#101827',.72),font:FONTS.includes(d.font)?d.font:'Noto Sans KR',heading:HEADINGS[d.headingStyle]?d.headingStyle:'line',icon:ICONS[d.iconStyle]?d.iconStyle:'number'};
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
 if(cover){
  rect(0,0,1280,720,p.navy);rect(846,0,434,720,lum(p.primary)>.17?mix(p.primary,p.navy,.66):p.primary);rect(846,0,9,720,p.secondary);
  rect(52,53,72,5,p.secondary);text(52,69,750,31,'JOBFIT INJE  /  CAREER PORTFOLIO',19,'#FFFFFF',true);
  text(52,117,750,55,d.job,27,'#E3EAF3',true);
  text(52,193,753,250,s.title,51,'#FFFFFF',true,'left',24);
  text(52,440,740,82,s.subtitle,25,'#E3EAF3',false,'left',17);
  rect(52,545,740,70,'#FFFFFF',9);text(70,554,705,52,s.insight||'검증된 경험으로 보여주는 직무 역량',22,p.navy,true,'left',15);
  const n=s.blocks.length,ht=Math.min(134,Math.floor((532-(n-1)*12)/n)),start=86+Math.max(0,Math.floor((532-(ht*n+(n-1)*12))/2));
  s.blocks.forEach((b,j)=>{const y=start+j*(ht+12);rect(877,y,350,ht,'#FFFFFF',12);rect(877,y,7,ht,p.secondary);text(893,y+10,316,33,b.heading,21,p.accentText,true);text(893,y+47,316,ht-51,b.text,22,p.ink,false,'left',13)});
  footer(true);
 }else{
  rect(0,0,1280,720,'#FFFFFF');rect(0,0,1280,10,p.primary);rect(0,10,1280,173,p.tint);
  const label=kind==='overview'?'EXPERIENCE':kind==='comparison'?'COMPARISON':kind==='evidence'?'EVIDENCE':'PROBLEM SOLVING';
  if(p.heading==='label'){rect(52,27,245,33,p.primary,5);text(63,32,223,25,label,15,onColor(p.primary),true)}
  else if(p.heading==='number'){text(52,21,68,48,String(i+1).padStart(2,'0'),32,p.accentText,true);text(128,34,640,27,label,16,p.accentText,true)}
  else{rect(52,42,65,4,p.secondary);text(130,30,600,28,label,17,p.accentText,true)}
  text(52,73,1176,70,s.title,38,p.ink,true,'left',22);
  text(52,143,1176,34,s.subtitle,19,p.muted,false,'left',14);
  const n=s.blocks.length;
  if(kind==='process'&&n>=3){
   const gap=18,w=(1176-(n-1)*gap)/n;
   s.blocks.forEach((b,j)=>{const x=52+j*(w+gap),y=226;rect(x,y,w,324,j%2?p.soft:p.tint,12);rect(x,y,w,8,j===n-1?p.secondary:p.primary);text(x+18,y+28,w-36,55,'STEP '+String(j+1).padStart(2,'0'),24,p.accentText,true);text(x+18,y+97,w-36,53,b.heading,24,p.ink,true,'left',18);text(x+18,y+163,w-36,145,b.text,22,p.ink,false,'left',14);if(j<n-1){rect(x+w+2,y+49,gap-4,2,p.secondary)}});
  }else{
   const cols=n===1?1:2,rows=Math.ceil(n/cols),gap=18,w=(1176-(cols-1)*gap)/cols,h=(324-(rows-1)*gap)/rows;
   s.blocks.forEach((b,j)=>{const x=52+(j%cols)*(w+gap),y=226+Math.floor(j/cols)*(h+gap);card(x,y,w,h,b,j,kind==='comparison'?(j%2?p.soft:p.tint):p.tint,j===n-1?p.secondary:p.primary)});
  }
  rect(52,573,1176,67,p.navy,8);text(71,587,1138,40,s.insight||'실제 경험과 지원 직무의 연결을 확인하세요.',22,'#FFFFFF',true,'left',15);
  footer();
 }
 if(d.practice){rect(1003,22,225,30,'#FFF1D6',5);text(1010,27,211,22,'연습용 가상 경험',15,'#6B3C0A',true,'center')}
 return {width:1280,height:720,kind,font:p.font,shapes:sh};
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const SLIDE_CSS=`.jfSlideList{display:grid;gap:16px}.jfSlide{width:100%;aspect-ratio:16/9;position:relative;container-type:inline-size;overflow:hidden;box-sizing:border-box;background:white;box-shadow:0 8px 24px #10203020;border:1px solid #d6dce3;border-radius:5px}.jfSlide .jfShape{position:absolute;box-sizing:border-box}.jfSlide .jfText{font-size:calc(var(--sz)*1cqw/12.8);line-height:1.22;white-space:pre;letter-spacing:0;overflow:visible}.jfSlide[style]{font-family:var(--jf-font), 'Noto Sans CJK KR','Malgun Gothic',sans-serif}.jfSlide .jfText{font-family:inherit}.jfSlideList .jfSlide{margin:0}@media print{@page{size:13.333in 7.5in;margin:0}.jfSlideList{display:block}.jfSlide{width:13.333in;height:7.5in;border:0;border-radius:0;box-shadow:none;break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}.jfSlide:last-child{break-after:auto}}`;
export function fontCss(fontFiles=[]){
 return fontFiles.filter(f=>[400,700].includes(f.weight)&&/^data:(?:font\/[\w.+-]+|application\/[\w.+-]+);base64,[A-Za-z0-9+/=]+$/.test(f.url)).map(f=>`@font-face{font-family:JOBFIT-Uploaded;src:url("${f.url}");font-weight:${f.weight};font-display:block;}`).join('');
}
export function renderPortfolioSlides(d,fontFiles=[]){
 if(!d.plan?.slides?.length)return '';
 const font=fontFiles.length?'JOBFIT-Uploaded':designSettings(d).font;
 return d.plan.slides.map((s,i)=>{const sc=portfolioScene(d,s,i);return `<article class="jfSlide" data-layout="${sc.kind}" style="--jf-font:'${esc(font)}'">${sc.shapes.map(x=>{const pos=`left:${100*x.x/1280}%;top:${100*x.y/720}%;width:${100*x.w/1280}%;height:${100*x.h/720}%`;return x.type==='rect'?`<div class="jfShape" style="${pos};background:${x.fill};border-radius:${100*x.r/1280}cqw"></div>`:`<div class="jfShape jfText" style="${pos};--sz:${x.size};color:${x.color};font-weight:${x.bold?700:400};text-align:${x.align}">${esc(x.lines.join('\n'))}</div>`}).join('')}</article>`}).join('');
}
export function portfolioHtml(d,fontFiles=[]){
 return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>JOBFIT 포트폴리오</title><style>'+fontCss(fontFiles)+SLIDE_CSS+'body{background:#edf1f5;margin:20px auto;padding:10px;max-width:1280px}@media print{html,body{margin:0!important;padding:0!important;background:#fff;max-width:none}}</style></head><body><main class="jfSlideList">'+renderPortfolioSlides(d,fontFiles)+'</main></body></html>';
}
export function downloadHtml(d,fontFiles=[]){
 const url=URL.createObjectURL(new Blob([portfolioHtml(d,fontFiles)],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='JOBFIT-portfolio'+(d.practice?'-practice':'')+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
