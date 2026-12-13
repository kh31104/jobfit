// Explicit classroom-only transmission. No research or portfolio data.
export async function submitClassroomKcaas(r,access){
    const key='jobfit:classroom-submit:'+r.context.cohort_id+':'+r.participant_code;let device=localStorage.getItem(key);if(!/^[a-f0-9]{64}$/.test(device||'')){device=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');localStorage.setItem(key,device);}
    const c=window.JOBFIT_RESEARCH_CONFIG||{};if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.supabaseUrl||'')||!c.publishableKey)throw Error('제출 서버 설정을 확인하세요.');
    const response=await fetch(c.supabaseUrl+'/functions/v1/classroom-kcaas-submit',{method:'POST',headers:{apikey:c.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({record:r,access_code:access,device_token:device})});const result=await response.json();if(!response.ok||result.ok!==true)throw Error(result.error||'제출하지 못했습니다.');
  return true;
}
