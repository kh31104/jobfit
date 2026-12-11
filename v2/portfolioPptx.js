import base from './pptxBase.js';
import {xml,zip} from './kcaasExport.js';
import {portfolioScene} from './portfolioDesign.js?v=6';
const ns='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const emu=n=>Math.round(n*9525);
export function portfolioPptx(d){
 const files={...base},slides=d.plan.slides;
 const rel=(id,t,target)=>'<Relationship Id="'+id+'" Type="'+ns+'/'+t+'" Target="'+target+'"/>';
 const ids=slides.map((_,i)=>'<p:sldId id="'+(256+i)+'" r:id="rId'+(101+i)+'"/>').join('');
 files['ppt/presentation.xml']=files['ppt/presentation.xml'].replace(/<p:sldIdLst>[\s\S]*?<\/p:sldIdLst>/,'<p:sldIdLst>'+ids+'</p:sldIdLst>');
 files['ppt/_rels/presentation.xml.rels']=files['ppt/_rels/presentation.xml.rels'].replace(/<Relationship\b[^>]*Type="[^"]*\/slide"[^>]*\/>/g,'').replace('</Relationships>',slides.map((_,i)=>rel('rId'+(101+i),'slide','slides/slide'+(i+1)+'.xml')).join('')+'</Relationships>');
 files['[Content_Types].xml']=files['[Content_Types].xml'].replace('</Types>',slides.map((_,i)=>'<Override PartName="/ppt/slides/slide'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>').join('')+'</Types>');
 slides.forEach((s,i)=>{
 let id=1,shapes='',mediaRels='';
 const scene=portfolioScene(d,s,i),font=xml(scene.font);
 for(const z of scene.shapes){
  id++;
  if(z.type==='image'){
   const name=(z.alt?'jf-keyvisual-':'jf-evidence-')+(i+1)+'-'+id+'.jpg',rid='rId'+id;
   files['ppt/media/'+name]=Uint8Array.from(atob(z.url.split(',')[1]),c=>c.charCodeAt(0));
   mediaRels+=rel(rid,'image','../media/'+name);
   shapes+='<p:pic><p:nvPicPr><p:cNvPr id="'+id+'" name="'+xml(z.alt||'Student evidence')+'" descr="'+xml(z.alt||'학생 제공 실제 증빙')+'"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="'+emu(z.x)+'" y="'+emu(z.y)+'"/><a:ext cx="'+emu(z.w)+'" cy="'+emu(z.h)+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>';
   if(!files['[Content_Types].xml'].includes('Extension="jpg"'))files['[Content_Types].xml']=files['[Content_Types].xml'].replace('</Types>','<Default Extension="jpg" ContentType="image/jpeg"/></Types>');
   continue;
  }
  const isText=z.type==='text',color=(z.color||'#172335').slice(1),size=Math.round((z.size||18)*75),align=z.align==='right'?'r':z.align==='center'?'ctr':'l';
  const paras=isText?z.lines.map(t=>'<a:p><a:pPr algn="'+align+'"><a:lnSpc><a:spcPct val="122000"/></a:lnSpc></a:pPr><a:r><a:rPr lang="ko-KR" sz="'+size+'"'+(z.bold?' b="1"':'')+'><a:solidFill><a:srgbClr val="'+color+'"/></a:solidFill><a:latin typeface="'+font+'"/><a:ea typeface="'+font+'"/><a:cs typeface="'+font+'"/></a:rPr><a:t>'+xml(t)+'</a:t></a:r><a:endParaRPr lang="ko-KR" sz="'+size+'"/></a:p>').join(''):'';
  const tx=isText?'<p:txBody><a:bodyPr wrap="none" lIns="0" rIns="0" tIns="0" bIns="0"><a:noAutofit/></a:bodyPr><a:lstStyle/>'+paras+'</p:txBody>':'';
  shapes+='<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="'+(isText?'Text ':'Design ')+id+'"/><p:cNvSpPr'+(isText?' txBox="1"':'')+'/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+emu(z.x)+'" y="'+emu(z.y)+'"/><a:ext cx="'+emu(z.w)+'" cy="'+emu(z.h)+'"/></a:xfrm><a:prstGeom prst="'+(!isText&&z.r?'roundRect':'rect')+'"><a:avLst>'+(!isText&&z.r?'<a:gd name="adj" fmla="val '+Math.min(50000,Math.round(z.r/Math.min(z.w,z.h)*100000))+'"/>':'')+'</a:avLst></a:prstGeom>'+(isText?'<a:noFill/>':'<a:solidFill><a:srgbClr val="'+z.fill.slice(1)+'"/></a:solidFill>')+'<a:ln><a:noFill/></a:ln></p:spPr>'+tx+'</p:sp>';
 }
 files['ppt/slides/slide'+(i+1)+'.xml']='<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="'+ns+'" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'+shapes+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>';
 files['ppt/slides/_rels/slide'+(i+1)+'.xml.rels']='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rel('rId1','slideLayout','../slideLayouts/slideLayout7.xml')+mediaRels+'</Relationships>';
 });
 return zip(files,'application/vnd.openxmlformats-officedocument.presentationml.presentation');
}
export function downloadPortfolioPptx(d){const url=URL.createObjectURL(portfolioPptx(d)),a=document.createElement('a');a.href=url;a.download='JOBFIT-portfolio'+(d.practice?'-practice':'')+'.pptx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}

// Fixed-font variant: rasterize at 2× only after the chosen font has loaded.
// Keeps the original, fully editable PPTX option independent.
export async function fixedPortfolioPptx(d,font){
 const raw=[];for(const [i,s] of d.plan.slides.entries()){
  const sc=portfolioScene(d,s,i),c=document.createElement('canvas');c.width=2560;c.height=1440;
  const g=c.getContext('2d');g.scale(2,2);
  for(const z of sc.shapes){
   if(z.type==='rect'){g.fillStyle=z.fill;g.beginPath();if(z.r&&g.roundRect)g.roundRect(z.x,z.y,z.w,z.h,z.r);else g.rect(z.x,z.y,z.w,z.h);g.fill();}
   else if(z.type==='image'){const img=new Image();img.src=z.url;await img.decode();g.drawImage(img,z.x,z.y,z.w,z.h);}
   else{g.fillStyle=z.color;g.font=(z.bold?'700 ':'400 ')+z.size+'px "'+font.replace(/"/g,'')+'", sans-serif';g.textAlign=z.align;g.textBaseline='top';const x=z.align==='center'?z.x+z.w/2:z.align==='right'?z.x+z.w:z.x;z.lines.forEach((line,j)=>g.fillText(line,x,z.y+j*z.size*1.22,z.w));}
  }
  const blob=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('슬라이드 이미지 저장 실패')),'image/png'));
  raw.push(new Uint8Array(await blob.arrayBuffer()));c.width=1;c.height=1;
 }
 return fixedPptxFromImages(d,raw);
}
export function fixedPptxFromImages(d,raw){
 const files={...base},slides=d.plan.slides;
 const rel=(id,t,target)=>'<Relationship Id="'+id+'" Type="'+ns+'/'+t+'" Target="'+target+'"/>';
 const ids=slides.map((_,i)=>'<p:sldId id="'+(256+i)+'" r:id="rId'+(101+i)+'"/>').join('');
 files['ppt/presentation.xml']=files['ppt/presentation.xml'].replace(/<p:sldIdLst>[\s\S]*?<\/p:sldIdLst>/,'<p:sldIdLst>'+ids+'</p:sldIdLst>');
 files['ppt/_rels/presentation.xml.rels']=files['ppt/_rels/presentation.xml.rels'].replace(/<Relationship\b[^>]*Type="[^"]*\/slide"[^>]*\/>/g,'').replace('</Relationships>',slides.map((_,i)=>rel('rId'+(101+i),'slide','slides/slide'+(i+1)+'.xml')).join('')+'</Relationships>');
 files['[Content_Types].xml']=files['[Content_Types].xml'].replace('</Types>',(files['[Content_Types].xml'].includes('Extension="png"')?'':'<Default Extension="png" ContentType="image/png"/>')+slides.map((_,i)=>'<Override PartName="/ppt/slides/slide'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>').join('')+'</Types>');
 raw.forEach((bytes,i)=>{
  files['ppt/media/jf-slide'+(i+1)+'.png']=bytes;
  files['ppt/slides/slide'+(i+1)+'.xml']='<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="'+ns+'" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:pic><p:nvPicPr><p:cNvPr id="2" name="Font-fixed slide" descr="'+xml(slides[i].title)+'"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+emu(1280)+'" cy="'+emu(720)+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>';
  files['ppt/slides/_rels/slide'+(i+1)+'.xml.rels']='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rel('rId1','slideLayout','../slideLayouts/slideLayout7.xml')+rel('rId2','image','../media/jf-slide'+(i+1)+'.png')+'</Relationships>';
 });
 return zip(files,'application/vnd.openxmlformats-officedocument.presentationml.presentation');
}
export async function downloadFixedPortfolioPptx(d,font){const blob=await fixedPortfolioPptx(d,font),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='JOBFIT-portfolio-font-fixed'+(d.practice?'-practice':'')+'.pptx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
