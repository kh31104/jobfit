// Shared K-CAAS-SF score computation/export. No identifiers beyond cohort and anonymous code.
export const K_VERSION='K-CAAS-SF-KR-2020-v1';
export function validKcaas(k){
  const version=k?.wordingVersion??k?.wording_version;
  return version===K_VERSION&&Array.isArray(k?.items)&&k.items.length===12&&k.items.every(v=>Number.isInteger(v)&&v>=1&&v<=5);
}
export function kScores(k){
  if(!validKcaas(k))return null;
  const avg=a=>a.reduce((n,x)=>n+x,0)/a.length;
  return {concern:avg(k.items.slice(0,3)),control:avg(k.items.slice(3,6)),curiosity:avg(k.items.slice(6,9)),confidence:avg(k.items.slice(9,12)),total:avg(k.items)};
}
export function kcaasRows(records){
  return records.map(r=>{
    const row={'익명코드':r.participant_code,'분반·수업코드':r.context?.cohort_id||''};
    const pre=r.pre_measurements,post=r.post_measurements,a=kScores(pre?.kcaas),b=kScores(post?.kcaas);
    for(const [label,m,s] of [['PRE',pre,a],['POST',post,b]]){
      row[label+'_상태']=s?'완료':'미확보 또는 버전·응답 불일치';row[label+'_저장일']=m?.captured_at||'';
      for(let i=0;i<12;i++)row[label+'_Q'+(i+1)]=s?m.kcaas.items[i]:null;
      for(const [key,name] of [['concern','관심'],['control','통제'],['curiosity','호기심'],['confidence','자신감'],['total','전체']])row[label+'_'+name]=s?.[key]??null;
    }
    for(const [key,name] of [['concern','관심'],['control','통제'],['curiosity','호기심'],['confidence','자신감'],['total','전체']])row['변화_'+name]=a&&b?b[key]-a[key]:null;
    return row;
  });
}
export function studentKRecord(s,course){
  const m=s.research?.measurements||{},make=x=>x?.kcaas?{captured_at:x.kcaas.capturedAt||x.capturedAt||null,kcaas:{...x.kcaas,wording_version:x.kcaas.wordingVersion}}:null;
  return {participant_code:s.profile?.anonCode||'',context:{cohort_id:course||s.profile?.courseCode||''},pre_measurements:make(m.pre),post_measurements:make(m.post)};
}
// Classroom-only files are separate from consent-gated research submissions.
export const K_CLASSROOM_SCHEMA='jobfit-kcaas-classroom-v1';
export function normalizeClassroomKcaas(input){
  if(input?.schema_version!==K_CLASSROOM_SCHEMA)throw Error('학기 말 검사결과 JSON 파일이 아닙니다.');
  const code=String(input.participant_code||'').trim(),cohort=String(input.context?.cohort_id||'').trim();
  if(!/^[A-Za-z0-9_-]{1,40}$/.test(code)||!/^INJE[A-Za-z0-9_-]{0,36}$/.test(cohort))throw Error('익명코드 또는 수업코드를 확인하세요.');
  const clean=m=>{
    if(!validKcaas(m?.kcaas))return null;
    return {captured_at:typeof m.captured_at==='string'?m.captured_at.slice(0,80):null,kcaas:{wording_version:K_VERSION,items:[...m.kcaas.items]}};
  };
  const pre=clean(input.pre_measurements),post=clean(input.post_measurements);
  if(!pre&&!post)throw Error('유효한 PRE 또는 POST 검사 결과가 없습니다.');
  return {schema_version:K_CLASSROOM_SCHEMA,participant_code:code,context:{cohort_id:cohort},pre_measurements:pre,post_measurements:post};
}
export function classroomKcaasRecord(state,course){
  return normalizeClassroomKcaas({schema_version:K_CLASSROOM_SCHEMA,...studentKRecord(state,course)});
}
export function mergeClassroomKcaas(records){
  const byCode=new Map();
  const newer=(old,next)=>!next?old:!old?next:(Date.parse(next.captured_at||'')||0)>=(Date.parse(old.captured_at||'')||0)?next:old;
  for(const input of records){
    const r=normalizeClassroomKcaas(input),key=r.context.cohort_id+'|'+r.participant_code,old=byCode.get(key);
    byCode.set(key,old?{...old,pre_measurements:newer(old.pre_measurements,r.pre_measurements),post_measurements:newer(old.post_measurements,r.post_measurements)}:r);
  }
  return [...byCode.values()].sort((a,b)=>(a.context.cohort_id+'|'+a.participant_code).localeCompare(b.context.cohort_id+'|'+b.participant_code));
}
// Minimal XLSX using uncompressed ZIP and inline text cells, no remote dependency.
export const xml=s=>String(s??'').replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function zip(files,mime='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'){const enc=new TextEncoder(),chunks=[],central=[];let offset=0;const u16=(v,o,n)=>v.setUint16(o,n,true),u32=(v,o,n)=>v.setUint32(o,n>>>0,true);for(const [name,body] of Object.entries(files)){const n=enc.encode(name),b=body instanceof Uint8Array?body:enc.encode(body);let crc=0xffffffff;for(const x of b){crc^=x;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=(crc^0xffffffff)>>>0;const h=new Uint8Array(30+n.length),v=new DataView(h.buffer);u32(v,0,0x04034b50);u16(v,4,20);u32(v,14,crc);u32(v,18,b.length);u32(v,22,b.length);u16(v,26,n.length);h.set(n,30);chunks.push(h,b);const c=new Uint8Array(46+n.length),w=new DataView(c.buffer);u32(w,0,0x02014b50);u16(w,4,20);u16(w,6,20);u32(w,16,crc);u32(w,20,b.length);u32(w,24,b.length);u16(w,28,n.length);u32(w,42,offset);c.set(n,46);central.push(c);offset+=h.length+b.length}const size=central.reduce((n,c)=>n+c.length,0),end=new Uint8Array(22),v=new DataView(end.buffer);u32(v,0,0x06054b50);u16(v,8,central.length);u16(v,10,central.length);u32(v,12,size);u32(v,16,offset);return new Blob([...chunks,...central,end],{type:mime})}
export function xlsx(rows){const headers=Object.keys(rows[0]||{}),values=[headers,...rows.map(r=>headers.map(h=>r[h]))],X='<?xml version="1.0" encoding="UTF-8"?>',ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rns='http://schemas.openxmlformats.org/officeDocument/2006/relationships';return zip({
'[Content_Types].xml':X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
'_rels/.rels':X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+rns+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
'xl/workbook.xml':X+'<workbook xmlns="'+ns+'" xmlns:r="'+rns+'"><sheets><sheet name="K-CAAS-SF" sheetId="1" r:id="rId1"/></sheets></workbook>',
'xl/_rels/workbook.xml.rels':X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+rns+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
'xl/worksheets/sheet1.xml':X+'<worksheet xmlns="'+ns+'"><sheetData>'+values.map((row,i)=>'<row r="'+(i+1)+'">'+row.map(v=>typeof v==='number'&&Number.isFinite(v)?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>'
})}
export function downloadXlsx(rows,name){const url=URL.createObjectURL(xlsx(rows)),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
