import base from './pptxBase.js';
import {xml,zip} from './kcaasExport.js';
import {portfolioScene} from './portfolioDesign.js';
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
 let id=1,shapes='';
 const scene=portfolioScene(d,s,i),font=xml(scene.font);
 for(const z of scene.shapes){
  id++;const isText=z.type==='text',color=(z.color||'#172335').slice(1),size=Math.round((z.size||18)*75),align=z.align==='right'?'r':z.align==='center'?'ctr':'l';
  const paras=isText?z.lines.map(t=>'<a:p><a:pPr algn="'+align+'"><a:lnSpc><a:spcPct val="122000"/></a:lnSpc></a:pPr><a:r><a:rPr lang="ko-KR" sz="'+size+'"'+(z.bold?' b="1"':'')+'><a:solidFill><a:srgbClr val="'+color+'"/></a:solidFill><a:latin typeface="'+font+'"/><a:ea typeface="'+font+'"/><a:cs typeface="'+font+'"/></a:rPr><a:t>'+xml(t)+'</a:t></a:r><a:endParaRPr lang="ko-KR" sz="'+size+'"/></a:p>').join(''):'';
  const tx=isText?'<p:txBody><a:bodyPr wrap="none" lIns="0" rIns="0" tIns="0" bIns="0"><a:noAutofit/></a:bodyPr><a:lstStyle/>'+paras+'</p:txBody>':'';
  shapes+='<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="'+(isText?'Text ':'Design ')+id+'"/><p:cNvSpPr'+(isText?' txBox="1"':'')+'/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+emu(z.x)+'" y="'+emu(z.y)+'"/><a:ext cx="'+emu(z.w)+'" cy="'+emu(z.h)+'"/></a:xfrm><a:prstGeom prst="'+(!isText&&z.r?'roundRect':'rect')+'"><a:avLst>'+(!isText&&z.r?'<a:gd name="adj" fmla="val '+Math.min(50000,Math.round(z.r/Math.min(z.w,z.h)*100000))+'"/>':'')+'</a:avLst></a:prstGeom>'+(isText?'<a:noFill/>':'<a:solidFill><a:srgbClr val="'+z.fill.slice(1)+'"/></a:solidFill>')+'<a:ln><a:noFill/></a:ln></p:spPr>'+tx+'</p:sp>';
 }
 files['ppt/slides/slide'+(i+1)+'.xml']='<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="'+ns+'" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'+shapes+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>';
 files['ppt/slides/_rels/slide'+(i+1)+'.xml.rels']='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rel('rId1','slideLayout','../slideLayouts/slideLayout7.xml')+'</Relationships>';
 });
 return zip(files,'application/vnd.openxmlformats-officedocument.presentationml.presentation');
}
export function downloadPortfolioPptx(d){const url=URL.createObjectURL(portfolioPptx(d)),a=document.createElement('a');a.href=url;a.download='JOBFIT-portfolio'+(d.practice?'-practice':'')+'.pptx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
