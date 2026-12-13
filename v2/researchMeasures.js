import {validKcaas,kScores,kcaasRows,studentKRecord,downloadXlsx,classroomKcaasRecord} from './kcaasExport.js?v=2';
const WORK24_URL='https://www.work24.go.kr/wk/r/c/1000/jobPsyExamList.do';
const WORK24_LABELS=['계획성','독립성','자기이해','진로활동경험','자기이해노력','진로수업경험','사회적 지지자원','진로의사결정','적극적 직업탐색','예비적 직업탐색','공식적 직업탐색','비공식적 직업탐색','취업준비노력','취업준비강도'];
const MEASURE_SESSION_KEY='jobfit:research-measures:loaded:v2';
const MEASURE_FUNCTION_NAME='research-measures';
let measureBundle=readMeasureSession();

export async function prepareResearchMeasures(ctx){
  if(hasVerifiedBundle())return true;
  try{
    measureBundle=await fetchMeasureBundle(ctx);
    sessionStorage.setItem(MEASURE_SESSION_KEY,JSON.stringify(measureBundle));
    return true;
  }catch(error){
    console.error(error);
    return false;
  }
}

export function renderMeasurePanel(ctx,timepoint='pre'){
  if(!hasVerifiedBundle())return renderLoadError();
  const KCAAS_SCALE=measureBundle.kcaas,SUDCO_SCALE=measureBundle.sudco;
  const saved=ctx.getState().research?.measurements?.[timepoint]||{};
  const w=saved.work24CollegeCareerReadiness||{},k=saved.kcaas||{},u=saved.sudco||{};
  const kItems=lockedSavedItems(k,KCAAS_SCALE),uItems=lockedSavedItems(u,SUDCO_SCALE);
  const prefix=timepoint==='post'?'post':'pre';
  const includeStrengthDeficit=timepoint==='post';
  const title=timepoint==='post'?'POST · 수업 후(학기 말) 측정':'PRE · 수업 전(시작점) 측정';
  const timing=timepoint==='post'?'수업을 모두 마친 뒤':'수업 시작 전';
  return `<div class="hr"></div><div class="block researchMeasurePanel" data-timepoint="${prefix}">
    <div class="sectionHead"><div><h3>${title}</h3><p class="help"><b>PRE는 수업 전(Before), POST는 수업 후(After)</b>를 뜻합니다. ${timing} 같은 익명코드로 측정하며 두 결과를 비교해 변화를 확인합니다.</p></div><span class="badge">수업 전 / 수업 후</span></div>
    <div class="callout info"><b>권장 순서</b><br>${includeStrengthDeficit?'① 고용24 대학생진로준비도검사 → ② 진로적응성 12문항 → ③ 강점활용·약점교정 9문항 → ④ 한 번에 저장':'① 고용24 대학생진로준비도검사 → ② 진로적응성 12문항 → ③ 한 번에 저장'}</div>

    <div class="summaryBox">
      <div class="sectionHead"><div><div class="kicker">PRIMARY OUTCOME · WORK24</div><h3>고용24 대학생진로준비도검사</h3><p class="help">대학생의 <b>진로발달 수준과 취업준비행동 수준</b>을 함께 확인하는 공식 검사입니다. 고용24에서 검사한 뒤 결과표에 표시된 14개 하위요인의 T점수를 이 화면에 그대로 입력합니다.</p></div><span class="badge">대학생 전용 · 88문항 · 약 20분</span></div>
      <div class="actions"><a class="btn secondary" href="${WORK24_URL}" target="_blank" rel="noopener">대학생진로준비도검사 화면 열기 ↗</a><a class="btn outline" href="https://www.work24.go.kr/wk/r/c/1000/jobPsyExamRsltList.do" target="_blank" rel="noopener">내 검사 결과 확인 ↗</a></div>
      <div class="callout warn"><b>고용24에서 ‘대학생진로준비도검사’를 선택하세요.</b><br>필터에서 <b>대학생 → 진로(취업)준비도</b>를 선택하면 찾기 쉽습니다. 구직준비도검사·찾아Dream과 다른 검사이며 PRE와 POST에서 동일한 검사를 사용합니다.</div>
      <div class="grid3" style="margin-top:12px"><div class="field"><label>검사일</label><input class="input" id="${prefix}Work24Date" type="date" value="${ctx.escapeHtml(w.examDate||'')}"></div>${WORK24_LABELS.map((label,i)=>`<div class="field"><label>${i+1}. ${label}</label><input class="input scoreInput" type="number" step="0.01" data-measure="${prefix}-work24" data-key="w${i+1}" value="${ctx.escapeHtml(w.scores?.[i]??'')}" placeholder="결과표 점수"></div>`).join('')}</div>
      <div class="status" id="${prefix}Work24Status">${complete(w.scores,14)?'14개 T점수 입력 완료':''}</div>
    </div>

    <details class="summaryBox" style="margin-top:14px" ${timepoint==='pre'?'open':''} data-scale-version="${KCAAS_SCALE.version}">
      <summary><b>K-CAAS-SF · 진로적응성 12문항</b> <span class="muted">(약 3–4분)</span></summary>
      <div style="margin-top:12px"><div class="callout info"><b>한국판 원문 확인 · PRE/POST 동일</b><br>김민선·고은영(2020) 논문 부록의 K-CAAS-SF 12문항과 동일한 문항·순서·응답척도를 사용합니다. 이전 다른 버전의 응답값은 자동 이관하지 않습니다.</div>
      <p class="help scaleInstruction" data-scale="kcaas">각 문항을 읽고 현재 자신과 일치하는 정도를 ${KCAAS_SCALE.response.min}(${KCAAS_SCALE.response.minLabel})–${KCAAS_SCALE.response.max}(${KCAAS_SCALE.response.maxLabel}) 중 하나로 응답하세요. 12문항에 모두 답한 뒤 아래의 ‘한 번에 저장’을 누르면 이 브라우저에 저장됩니다.</p>
      <div class="measureItems">${itemStatementInputs(ctx,prefix,'kcaas',KCAAS_SCALE,kItems)}</div>
      <div class="grid4" style="margin-top:12px">${scoreBox(`${prefix}KConcern`,'관심',k.concern)}${scoreBox(`${prefix}KControl`,'통제',k.control)}${scoreBox(`${prefix}KCuriosity`,'호기심',k.curiosity)}${scoreBox(`${prefix}KConfidence`,'자신감',k.confidence)}</div>
      <div class="status" id="${prefix}KTotal"></div></div>
    </details>

    ${includeStrengthDeficit?`<details class="summaryBox" style="margin-top:14px" data-scale-version="${SUDCO_SCALE.version}">
      <summary><b>강점활용·약점교정 행동 · 9문항</b> <span class="muted">(약 2–3분)</span></summary>
      <div style="margin-top:12px"><div class="callout info"><b>조영아(2019) 최종 한국판 · 5+4 총 9문항</b><br>한국 대학생 타당화 결과에 따라 원척도 6번 문항을 삭제한 최종 9문항을 사용합니다. 문항은 논문 &lt;표 8&gt;의 최종 척도와 동일합니다.</div>
      <p class="help scaleInstruction" data-scale="sudco">각 문항은 ${SUDCO_SCALE.response.min}(${SUDCO_SCALE.response.minLabel})–${SUDCO_SCALE.response.max}(${SUDCO_SCALE.response.maxLabel})로 응답하세요.</p>
      <div class="measureItems">${itemStatementInputs(ctx,prefix,'sudco',SUDCO_SCALE,uItems)}</div>
      <div class="grid2" style="margin-top:12px">${scoreBox(`${prefix}StrengthUse`,'강점활용',u.strengthUse)}${scoreBox(`${prefix}DeficitCorrection`,'약점교정',u.deficitCorrection)}</div></div>
    </details>`:''}

    <div class="actions"><button class="btn primary" id="${prefix}MeasureSave">${title} 한 번에 저장</button></div><div class="status" id="${prefix}MeasureStatus"></div>
  </div>`;
}

export function bindMeasurePanel(ctx,timepoint='pre'){
  if(!hasVerifiedBundle())return;
  const KCAAS_SCALE=measureBundle.kcaas,SUDCO_SCALE=measureBundle.sudco;
  const prefix=timepoint==='post'?'post':'pre';
  const saveBtn=document.getElementById(`${prefix}MeasureSave`);if(!saveBtn)return;
  const wInputs=[...document.querySelectorAll(`[data-measure="${prefix}-work24"]`)];
  const kInputs=[...document.querySelectorAll(`[data-measure="${prefix}-kcaas"]`)];
  const uInputs=[...document.querySelectorAll(`[data-measure="${prefix}-sudco"]`)];
  const update=()=>{
    const w=vals(wInputs),k=vals(kInputs),u=vals(uInputs),ks=kcaasScores(k),us=sudcoScores(u);
    set(`${prefix}KConcern`,ks.concern);set(`${prefix}KControl`,ks.control);set(`${prefix}KCuriosity`,ks.curiosity);set(`${prefix}KConfidence`,ks.confidence);
    const ktEl=document.getElementById(`${prefix}KTotal`);if(ktEl)ktEl.textContent=ks.total===null?'':'진로적응성 전체 평균 '+ks.total.toFixed(2);
    set(`${prefix}StrengthUse`,us.strengthUse);set(`${prefix}DeficitCorrection`,us.deficitCorrection);
    const ws=document.getElementById(`${prefix}Work24Status`);if(ws)ws.textContent=complete(w,14)?'14개 T점수 입력 완료':`${w.filter(x=>x!==null).length}/14 입력`;
  };
  [...wInputs,...kInputs,...uInputs].forEach(el=>el.addEventListener('input',update));update();
  saveBtn.addEventListener('click',()=>{
    update();
    const w=vals(wInputs),k=vals(kInputs),u=vals(uInputs),state=ctx.getState();
    const prior=state.research?.measurements?.[timepoint]||{};
    const block={
      ...prior,
      capturedAt:new Date().toISOString(),
      work24CollegeCareerReadiness:{instrument:'고용24 대학생진로준비도검사',source:'Work24/Korea Employment Information Service',examDate:document.getElementById(`${prefix}Work24Date`)?.value||'',itemCount:14,scores:w,labels:WORK24_LABELS,scoreType:'T-score',scoreSchema:'official-result-subscales-14',wordingStatus:'official-external-test-results-only'},
      kcaas:kcaasBlock(k),
      ...(uInputs.length?{sudco:strengthDeficitBlock(u,'post-course')}: {})
    };
    ctx.saveState({research:{...state.research,measurements:{...(state.research?.measurements||{}),[timepoint]:block}}});
    const missing=[];if(!complete(w,14))missing.push('고용24 14개 T점수');if(!complete(k,KCAAS_SCALE.itemCount))missing.push('진로적응성 12문항');if(uInputs.length&&!complete(u,SUDCO_SCALE.itemCount))missing.push('강점활용·약점교정 9문항');
    document.getElementById(`${prefix}MeasureStatus`).textContent=missing.length?`저장했습니다. 미완료: ${missing.join(' · ')}`:`${uInputs.length?'세':'두'} 측정이 모두 저장되었습니다.`;
    ctx.toast(`${prefix.toUpperCase()} 측정 저장 완료`);
  });
}

export function renderStrengthMeasure(ctx,timepoint='pre'){
  if(!hasVerifiedBundle())return renderLoadError();
  const SUDCO_SCALE=measureBundle.sudco;
  const saved=ctx.getState().research?.measurements?.[timepoint]?.sudco||{};
  const items=lockedSavedItems(saved,SUDCO_SCALE);
  const prefix=timepoint==='post'?'post':'pre';
  return `<div class="hr"></div><div class="block strengthMeasurePanel" data-scale-version="${SUDCO_SCALE.version}">
    <div class="sectionHead"><div><div class="kicker">STEP 2 · QUICK CHECK</div><h3>경험 분석 전 강점행동 9문항</h3><p class="help">01 확인 후 02 경험을 떠올리기 전에 한 번만 응답합니다. 최근 대학생활·학습·진로준비에서의 실제 행동을 기준으로 체크하세요.</p></div><span class="badge">약 2–3분</span></div>
    <details class="summaryBox" open>
      <summary><b>강점활용·약점교정 행동 · 9문항</b></summary>
      <div style="margin-top:12px"><div class="callout info"><b>조영아(2019) 최종 한국판 · 5+4 총 9문항</b><br>한국 대학생 650명을 대상으로 번안·타당화한 연구의 최종 척도입니다. 원척도 6번 문항은 타당화 과정에서 삭제되었습니다.</div>
      <p class="help scaleInstruction" data-scale="sudco">각 문항은 ${SUDCO_SCALE.response.min}(${SUDCO_SCALE.response.minLabel})–${SUDCO_SCALE.response.max}(${SUDCO_SCALE.response.maxLabel})로 응답하세요.</p>
      <div class="measureItems">${itemStatementInputs(ctx,prefix,'sudco',SUDCO_SCALE,items)}</div>
      <div class="grid2" style="margin-top:12px">${scoreBox(`${prefix}StrengthUse`,'강점활용',saved.strengthUse)}${scoreBox(`${prefix}DeficitCorrection`,'약점교정',saved.deficitCorrection)}</div></div>
    </details>
    <div class="actions"><button class="btn primary" id="${prefix}StrengthMeasureSave">강점행동 측정 저장</button></div><div class="status" id="${prefix}StrengthMeasureStatus"></div>
  </div>`;
}

export function bindStrengthMeasure(ctx,timepoint='pre'){
  if(!hasVerifiedBundle())return;
  const SUDCO_SCALE=measureBundle.sudco;
  const prefix=timepoint==='post'?'post':'pre';
  const saveBtn=document.getElementById(`${prefix}StrengthMeasureSave`);if(!saveBtn)return;
  const inputs=[...document.querySelectorAll(`[data-measure="${prefix}-sudco"]`)];
  const update=()=>{const values=vals(inputs),scores=sudcoScores(values);set(`${prefix}StrengthUse`,scores.strengthUse);set(`${prefix}DeficitCorrection`,scores.deficitCorrection)};
  inputs.forEach(el=>el.addEventListener('input',update));update();
  saveBtn.addEventListener('click',()=>{
    update();
    const values=vals(inputs),state=ctx.getState(),measurements=state.research?.measurements||{},prior=measurements[timepoint]||{};
    const block={...prior,strengthMeasureCapturedAt:new Date().toISOString(),sudco:strengthDeficitBlock(values,'step2-before-experience-strength-analysis')};
    ctx.saveState({research:{...state.research,measurements:{...measurements,[timepoint]:block}}});
    const done=complete(values,SUDCO_SCALE.itemCount);
    document.getElementById(`${prefix}StrengthMeasureStatus`).textContent=done?'9문항이 저장되었습니다. 이제 02에서 경험을 떠올려 보세요.':`저장했습니다. ${values.filter(x=>x!==null).length}/9 입력`;
    ctx.toast('강점활용·약점교정 측정 저장 완료');
    if(done){
      const next=[...document.querySelectorAll('.experienceCompetencyWeek4 > .block')].find(b=>b.querySelector(':scope > .moduleHead > span')?.textContent?.trim()==='02');
      if(next)window.JobfitStepAccordion?.openBlock?.(next);
    }
  });
}

function renderLoadError(){return `<div class="hr"></div><div class="block"><div class="callout warn"><b>검사 문항을 불러오지 못했습니다.</b><br>인터넷 연결을 확인한 뒤 새로고침해 주세요. 계속 표시되면 교수자에게 알려주세요.</div></div>`}

async function fetchMeasureBundle(ctx){
  const config=window.JOBFIT_RESEARCH_CONFIG||{},base=String(config.supabaseUrl||'').replace(/\/$/,'');
  if(!base||!config.publishableKey)throw new Error('검사 서버 설정을 확인해 주세요.');
  const response=await fetch(`${base}/functions/v1/${MEASURE_FUNCTION_NAME}`,{method:'POST',headers:{'Content-Type':'application/json','apikey':config.publishableKey},body:JSON.stringify({course:ctx.courseConfig?.course||''})});
  const body=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error('검사 문항을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
  const bundle=body?.measures;if(!verifyBundle(bundle))throw new Error('검사 버전 검증에 실패했습니다. 교수자에게 알려 주세요.');return bundle;
}

function readMeasureSession(){try{const value=JSON.parse(sessionStorage.getItem(MEASURE_SESSION_KEY)||'null');return verifyBundle(value)?value:null}catch{return null}}
function hasVerifiedBundle(){return verifyBundle(measureBundle)}
function verifyBundle(bundle){return !!(bundle&&bundle.schemaVersion==='jobfit-research-measures-v1'&&bundle.kcaas?.version==='K-CAAS-SF-KR-2020-v1'&&bundle.kcaas?.itemCount===12&&Array.isArray(bundle.kcaas?.items)&&bundle.kcaas.items.length===12&&bundle.sudco?.version==='SUDCO-CHO-KR-2019-9-v1'&&bundle.sudco?.itemCount===9&&Array.isArray(bundle.sudco?.items)&&bundle.sudco.items.length===9&&JSON.stringify(bundle.sudco.itemNumbers)===JSON.stringify([1,2,3,4,5,7,8,9,10]))}
function kcaasScores(items){return {concern:avg(items.slice(0,3)),control:avg(items.slice(3,6)),curiosity:avg(items.slice(6,9)),confidence:avg(items.slice(9,12)),total:avg(items)}}
function sudcoScores(items){return {strengthUse:avg(items.slice(0,5)),deficitCorrection:avg(items.slice(5,9))}}
function kcaasBlock(items){const scale=measureBundle.kcaas,s=kcaasScores(items);return {instrument:scale.instrument,itemCount:scale.itemCount,responseRange:`${scale.response.min}-${scale.response.max}`,responseAnchors:{min:scale.response.minLabel,max:scale.response.maxLabel},itemNumbers:[...scale.itemNumbers],items,...s,scoring:'mean; concern=items1-3, control=items4-6, curiosity=items7-9, confidence=items10-12, total=items1-12',wordingVersion:scale.version,wordingStatus:'official-appendix-12-items-verified',locked:true,source:scale.source}}
function strengthDeficitBlock(items,captureContext){const scale=measureBundle.sudco,s=sudcoScores(items);return {instrument:scale.instrument,itemCount:scale.itemCount,responseRange:`${scale.response.min}-${scale.response.max}`,responseAnchors:{min:scale.response.minLabel,max:scale.response.maxLabel},itemNumbers:[...scale.itemNumbers],items,...s,scoring:'mean; strengthUse=stored items1-5 (original items 1-5), deficitCorrection=stored items6-9 (original items 7-10)',wordingVersion:scale.version,wordingStatus:'official-cho-2019-final-9-items',locked:true,source:scale.source,captureContext}}
function lockedSavedItems(saved,scale){return saved?.wordingVersion===scale.version&&Array.isArray(saved?.items)&&saved.items.length===scale.itemCount?saved.items:[]}
function itemStatementInputs(ctx,prefix,key,scale,items=[]){return scale.items.map((text,i)=>{const n=scale.itemNumbers[i];return `<div class="measureItem" data-original-item-number="${n}"><div class="measureStatement"><b>${n}</b><span>${ctx.escapeHtml(text)}</span></div><div class="field"><label class="srOnly">문항 ${n}</label><input class="input scoreInput" type="number" inputmode="numeric" min="${scale.response.min}" max="${scale.response.max}" step="1" data-measure="${prefix}-${key}" data-scale-version="${scale.version}" data-original-item-number="${n}" value="${ctx.escapeHtml(items?.[i]??'')}" placeholder="${scale.response.min}–${scale.response.max}"></div></div>`}).join('')}
function scoreBox(id,label,value){return `<div class="field"><label>${label} 평균</label><input class="input scoreInput" id="${id}" value="${value??''}" readonly></div>`}
function vals(nodes){return nodes.map(x=>{const v=x.value;if(v==='')return null;const n=Number(v);return Number.isFinite(n)?n:null})}
function avg(arr){const v=arr.filter(x=>x!==null&&Number.isFinite(x));return v.length===arr.length&&v.length?v.reduce((a,b)=>a+b,0)/v.length:null}
function set(id,n){const el=document.getElementById(id);if(el)el.value=n===null?'':n.toFixed(2)}
function complete(arr,n){return Array.isArray(arr)&&arr.length===n&&arr.every(x=>x!==null&&x!==''&&Number.isFinite(Number(x)))}

// Separate INJE STEP 11 panel; preserves all PRE and non-K-CAAS data.
export function renderInjeKcaas(ctx){
  const saved=ctx.getState().research?.measurements?.post?.kcaas,scale=measureBundle?.kcaas;
  return `<div class="summaryBox"><h3>K-CAAS-SF · 학기 말 진로적응성 12문항</h3><p>PRE는 기존 기록만 확인합니다. 지금 다시 작성하지 않습니다. 동일한 익명코드의 POST와 비교합니다.</p><div id="kcaasComparison"></div>
  ${hasVerifiedBundle()?`<p>${ctx.escapeHtml(scale.response.minLabel)} (1) ~ ${ctx.escapeHtml(scale.response.maxLabel)} (5)</p><div class="measureItems">${itemStatementInputs(ctx,'post','kcaas',scale,lockedSavedItems(saved,scale))}</div><button class="btn primary" id="injeKcaasSave">POST 12문항 저장</button>`:renderLoadError()}
  <div class="field"><label for="injeClassAccess">교수님이 알려준 수업 제출코드</label><input class="input" id="injeClassAccess" autocomplete="off" autocapitalize="characters" maxlength="12" placeholder="수업 제출코드 12자리"></div><p class="help">제출하면 익명코드·수업코드와 PRE/POST 진로적응성 검사 결과만 교수자에게 전달됩니다. 수업 확인용이며 연구자료 전송이 아닙니다.</p><button class="btn primary" id="injeClassSend">교수님께 검사결과 제출</button><div class="actions"><button class="btn secondary" id="injeKcaasXlsx">내 PRE·POST 엑셀 저장</button><button class="btn outline" id="injeKcaasClassroom">교수자 확인용 검사결과 JSON 저장</button></div><p class="help">JSON은 익명코드·수업코드·진로적응성 검사결과만 포함합니다. 파일 저장은 제출 실패 시 사용할 수 있는 대체 방법입니다.</p><div id="injeKcaasConsent"></div><p class="status" id="injeKcaasStatus" role="status"></p></div>`;
}
export function bindInjeKcaas(ctx){
  const el=id=>document.getElementById(id),status=t=>{el('injeKcaasStatus').textContent=t;ctx.toast(t)};
  function update(){
    const r=studentKRecord(ctx.getState(),ctx.courseConfig.course),p=r.pre_measurements,q=r.post_measurements,a=kScores(p?.kcaas),b=kScores(q?.kcaas),fmt=n=>n===null||n===undefined?'—':n.toFixed(2);
    el('kcaasComparison').innerHTML=`<div class="callout ${a?'good':'warn'}">PRE: ${a?'기존 12문항 확보':'미확보 또는 문항·버전 불일치. 기존 브라우저·백업을 확인하세요.'} · POST: ${b?'저장 완료':'미완료'}${a?'':'<div style="margin-top:8px"><button type="button" class="btn outline" id="injeKcaasGoPre" style="font-size:13px;padding:6px 10px">STEP 1 PRE 확인·복원 →</button><p class="help">수업 시작 전 응답 기록이 있는 경우에만 확인·복원하세요. 지금 새로 검사한 값은 PRE가 아닙니다.</p></div>'}</div><div style="overflow-x:auto"><table><thead><tr><th>측정 영역</th><th>PRE</th><th>POST</th><th>변화</th></tr></thead><tbody>${[['concern','관심'],['control','통제'],['curiosity','호기심'],['confidence','자신감'],['total','전체']].map(([k,l])=>`<tr><td>${l}</td><td>${fmt(a?.[k])}</td><td>${fmt(b?.[k])}</td><td>${fmt(a&&b?b[k]-a[k]:null)}</td></tr>`).join('')}</tbody></table></div>`;
    el('injeKcaasGoPre')?.addEventListener('click',async()=>{await ctx.navigate(0);const panel=document.querySelector('.researchMeasurePanel[data-timepoint="pre"]');if(panel){window.JobfitStepAccordion?.openBlock?.(panel);const section=panel.querySelector('[data-measure="pre-kcaas"]')?.closest('details');if(section){section.open=true;section.scrollIntoView({block:'start'});}else panel.scrollIntoView({block:'start'});}});
    const st=ctx.researchSyncStatus(),code=r.participant_code; el("injeClassSend").disabled=!b||!code;
    el('injeKcaasConsent').innerHTML=st.enabled?`<a href="${ctx.escapeHtml(st.consentDocumentUrl)}" target="_blank" rel="noopener">승인된 연구 안내문</a><label class="checkRow"><input type="checkbox" id="injeKcaasAgree">연구 안내를 읽고 익명 진로적응성 자료 제공에 자발적으로 동의합니다. 미동의에 따른 불이익은 없습니다.</label><button class="btn primary" id="injeKcaasSubmit" ${!b||!code?'disabled':''}>교수자 페이지에 검사 제출</button>`:'<p class="help">연구자료 중앙 전송은 승인된 연구동의 절차가 활성화되면 이용할 수 있습니다. 수업 확인용 제출은 위 버튼을 이용하세요.</p>';
    el('injeKcaasSubmit')?.addEventListener('click',async()=>{if(!el('injeKcaasAgree')?.checked)return status('동의한 경우에만 제출할 수 있습니다.');const button=el('injeKcaasSubmit');button.disabled=true;try{await ctx.syncResearchData({kcaasOnly:true});status('교수자 페이지로 전송했습니다.')}catch(e){status(e.message)}finally{button.disabled=false}});
  }
  el('injeKcaasSave')?.addEventListener('click',()=>{const items=vals([...document.querySelectorAll('[data-measure="post-kcaas"]')]);if(items.length!==12||items.some(x=>!Number.isInteger(x)||x<1||x>5))return status('12문항 모두 1~5의 정수로 응답하세요.');const s=ctx.getState(),m=s.research?.measurements||{},old=m.post||{},now=new Date().toISOString();ctx.saveState({research:{measurements:{post:{...old,capturedAt:now,kcaas:{...kcaasBlock(items),capturedAt:now}}}}});update();status('POST 진로적응성 검사 저장 완료')});
  el('injeClassSend').onclick=async()=>{const button=el('injeClassSend');try{
    const r=classroomKcaasRecord(ctx.getState(),ctx.courseConfig.course);if(!validKcaas(r.post_measurements?.kcaas))return status('POST 12문항을 먼저 저장하세요.');
    const access=el('injeClassAccess').value.trim().toUpperCase();if(!/^[A-F0-9]{12}$/.test(access))return status('교수님이 알려준 12자리 수업 제출코드를 입력하세요.');
    if(r.context.cohort_id==='INJE-2026-2')r.context.cohort_id='INJE2026';
    const key='jobfit:classroom-submit:'+r.context.cohort_id+':'+r.participant_code;let device=localStorage.getItem(key);if(!/^[a-f0-9]{64}$/.test(device||'')){device=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');localStorage.setItem(key,device);}
    const c=window.JOBFIT_RESEARCH_CONFIG||{};if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.supabaseUrl||'')||!c.publishableKey)throw Error('제출 서버 설정을 확인하세요.');
    button.disabled=true;const response=await fetch(c.supabaseUrl+'/functions/v1/classroom-kcaas-submit',{method:'POST',headers:{apikey:c.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({record:r,access_code:access,device_token:device})});const result=await response.json();if(!response.ok||result.ok!==true)throw Error(result.error||'제출하지 못했습니다.');
    el('injeClassAccess').value='';status('교수님께 검사결과 제출 완료. 같은 기기에서 다시 제출할 수 있습니다.');
  }catch(e){status(e.message||'제출하지 못했습니다. JSON 파일 저장을 이용하세요.')}finally{update()}};
  el('injeKcaasClassroom').onclick=()=>{try{const r=classroomKcaasRecord(ctx.getState(),ctx.courseConfig.course),url=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='jobfit-kcaas-'+r.participant_code+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('교수자 확인용 파일을 저장했습니다. 직접 제출하세요.')}catch(e){status(e.message)}};
  el('injeKcaasXlsx').onclick=()=>{const r=studentKRecord(ctx.getState(),ctx.courseConfig.course);if(!r.participant_code)return status('STEP 1에서 익명코드를 먼저 확인하세요.');if(!validKcaas(r.pre_measurements?.kcaas)&&!validKcaas(r.post_measurements?.kcaas))return status('저장된 유효한 검사 결과가 없습니다.');downloadXlsx(kcaasRows([r]),'JOBFIT-KCAAS-PRE-POST.xlsx');status('개인 검사 결과를 저장했습니다.')};update();
}
