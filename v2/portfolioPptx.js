import base from './pptxBase.js';
import {xml,zip} from './kcaasExport.js';
const ns='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const emu=n=>Math.round(n*914400);
export function portfolioPptx(d){
 const files={...base},slides=d.plan.slides,c=/^#[0-9a-f]{6}$/i.test(d.color)?d.color.slice(1):'1559A6',font=xml(d.font||'맑은 고딕');
 const rel=(id,t,target)=>'<Relationship Id="'+id+'" Type="'+ns+'/'+t+'" Target="'+target+'"/>';
 const ids=slides.map((_,i)=>'<p:sldId id="'+(256+i)+'" r:id="rId'+(101+i)+'"/>').join('');
 files['ppt/presentation.xml']=files['ppt/presentation.xml'].replace(/<p:sldIdLst>[\s\S]*?<\/p:sldIdLst>/,'<p:sldIdLst>'+ids+'</p:sldIdLst>');
 files['ppt/_rels/presentation.xml.rels']=files['ppt/_rels/presentation.xml.rels'].replace(/<Relationship\b[^>]*Type="[^"]*\/slide"[^>]*\/>/g,'').replace('</Relationships>',slides.map((_,i)=>rel('rId'+(101+i),'slide','slides/slide'+(i+1)+'.xml')).join('')+'</Relationships>');
 files['[Content_Types].xml']=files['[Content_Types].xml'].replace('</Types>',slides.map((_,i)=>'<Override PartName="/ppt/slides/slide'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>').join('')+'</Types>');
 slides.forEach((s,i)=>{
 let id=1,shapes='';
 const box=(x,y,w,h,text,size,color='172335',fill='',bold=false)=>{
  id++;const paras=String(text||'').split(/\n/).map(t=>'<a:p><a:r><a:rPr lang="ko-KR" sz="'+size*100+'"'+(bold?' b="1"':'')+'><a:solidFill><a:srgbClr val="'+color+'"/></a:solidFill><a:latin typeface="'+font+'"/><a:ea typeface="'+font+'"/></a:rPr><a:t>'+xml(t)+'</a:t></a:r><a:endParaRPr lang="ko-KR"/></a:p>').join('');
  shapes+='<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="Text '+id+'"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+emu(x)+'" y="'+emu(y)+'"/><a:ext cx="'+emu(w)+'" cy="'+emu(h)+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'+(fill?'<a:solidFill><a:srgbClr val="'+fill+'"/></a:solidFill>':'<a:noFill/>')+'<a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="91440" rIns="91440" tIns="45720" bIns="45720"><a:normAutofit/></a:bodyPr><a:lstStyle/>'+paras+'</p:txBody></p:sp>';
 };
 box(.45,.25,12.4,.4,(i+1)+' / '+slides.length+'   |   '+d.job+(d.practice?'   |   연습용 가상 경험':''),12,'52647A');
 box(.45,.8,12.4,1.35,s.title,s.kind==='cover'?32:26,c,'',true);
 box(.48,2.05,12.35,.75,s.subtitle,17);
 s.blocks.forEach((b,j)=>{const x=.55+(j%2)*6.13,y=2.95+Math.floor(j/2)*1.42;box(x,y,5.94,.45,b.heading,17,c,'F1F5F9',true);box(x,y+.45,5.94,.94,b.text,15,'172335','F1F5F9')});
 box(.48,5.9,12.35,.67,s.insight,17,c,'',true);box(.48,6.65,12.35,.5,s.evidence,12,'52647A');
 files['ppt/slides/slide'+(i+1)+'.xml']='<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="'+ns+'" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'+shapes+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>';
 files['ppt/slides/_rels/slide'+(i+1)+'.xml.rels']='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rel('rId1','slideLayout','../slideLayouts/slideLayout7.xml')+'</Relationships>';
 });
 return zip(files,'application/vnd.openxmlformats-officedocument.presentationml.presentation');
}
export function downloadPortfolioPptx(d){const url=URL.createObjectURL(portfolioPptx(d)),a=document.createElement('a');a.href=url;a.download='JOBFIT-portfolio'+(d.practice?'-practice':'')+'.pptx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
