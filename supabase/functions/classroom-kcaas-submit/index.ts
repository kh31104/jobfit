// Classroom-only, explicit student submit; never uses research consent/data.
const origin='https://kh31104.github.io';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'};
const send=(status:number,body:object)=>new Response(JSON.stringify(body),{status,headers});
function measurement(m:any,requireDate=false){
 if(!m || m.kcaas?.wording_version!=='K-CAAS-SF-KR-2020-v1'||!Array.isArray(m.kcaas.items)||m.kcaas.items.length!==12||!m.kcaas.items.every((v:unknown)=>Number.isInteger(v)&&Number(v)>=1&&Number(v)<=5) ) return null;
 const date=typeof m.captured_at==='string'&&Number.isFinite(Date.parse(m.captured_at))?new Date(m.captured_at).toISOString():null;
 if(requireDate&&!date)return null;
 return {captured_at:date,kcaas:{wording_version:'K-CAAS-SF-KR-2020-v1',items:[...m.kcaas.items]}};
}
Deno.serve(async(req)=>{
 if(req.headers.get('origin')!==origin)return send(403,{error:'허용되지 않은 요청입니다.'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return send(405,{error:'허용되지 않은 요청입니다.'});
 try{
  const raw=await req.text();if(raw.length>5000)return send(413,{error:'제출 범위를 확인하세요.'});
  const {record:r,access_code,device_token}=JSON.parse(raw);
  const pre=measurement(r?.pre_measurements),post=measurement(r?.post_measurements,true);
  if(r?.schema_version!=='jobfit-kcaas-classroom-v1'||r.context?.cohort_id!=='INJE2026'||typeof r.participant_code!=='string'||!/^[A-Za-z0-9_-]{1,40}$/.test(r.participant_code)||typeof access_code!=='string'||!/^[A-F0-9]{12}$/.test(access_code)||typeof device_token!=='string'||!/^[a-f0-9]{64}$/.test(device_token)||!post)return send(400,{error:'수업 제출코드와 POST 검사 저장 여부를 확인하세요.'});
  const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),base=Deno.env.get('SUPABASE_URL');if(!key||!base)return send(503,{error:'제출 서버 설정을 확인해 주세요.'});
  const resp=await fetch(base+'/rest/v1/rpc/submit_classroom_kcaas',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({p_course:r.context.cohort_id,p_access:access_code,p_code:r.participant_code,p_device:device_token,p_pre:pre,p_post:post})});
  if(!resp.ok)return send(503,{error:'제출이 완료되지 않았습니다. 잠시 후 다시 시도하거나 JSON 파일을 저장하세요.'});
  if(await resp.json()!==true)return send(403,{error:'수업 제출코드가 틀렸거나 다른 기기에서 이미 제출한 익명코드입니다. 교수님께 문의하세요.'});
  return send(200,{ok:true});
 }catch{return send(400,{error:'제출 형식을 확인해 주세요.'});}
});