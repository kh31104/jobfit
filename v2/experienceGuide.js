// JOBFIT INJE original memory prompts. The reference app's public hierarchy
// (school/outside > activity > problem) informed the navigation, not its case text.
// No fictional scores, outcomes or STAR answers are imported into student records.
const groups=[
 ['교내','수업·팀 프로젝트','팀프로젝트',['조별 발표','팀 보고서','캡스톤 프로젝트','실험·실습']],
 ['교내','학생회·학과 활동','동아리·학생회',['학생회 운영','축제·행사','신입생 안내','과대표']],
 ['교내','동아리','동아리·학생회',['학술 동아리','공연·예술','스포츠','창업 동아리']],
 ['교내','교내 공모전','공모전·대외활동',['아이디어 공모','학술 발표','창업 경진']],
 ['교내','근로·연구','아르바이트·근로',['근로장학','학과 조교','학부연구생']],
 ['교내','학교 프로그램','수업·과제',['멘토링·튜터링','학교 홍보','교환학생']],
 ['교내','학점 연계 실습','인턴·현장실습',['병원·기관 실습','기업 현장실습','교육 실습']],
 ['교외','아르바이트','아르바이트·근로',['카페','편의점','음식점','의류·화장품 매장','학원·과외','물류·택배','고객상담','행사 스태프']],
 ['교외','인턴·계약직','인턴·현장실습',['사무 인턴','마케팅 인턴','기업 체험']],
 ['교외','대외활동','공모전·대외활동',['기업 서포터즈','기자단','기관 홍보 활동']],
 ['교외','교외 공모전','공모전·대외활동',['마케팅','아이디어·기획','영상·디자인']],
 ['교외','봉사활동','봉사활동',['교육봉사','지역사회 봉사','의료봉사','해외봉사']],
 ['교외','개인 프로젝트','개인프로젝트',['블로그·SNS','유튜브 콘텐츠','웹·앱 개발','온라인 커뮤니티']],
 ['교외','창업·부업','개인프로젝트',['온라인 판매','중고거래','소규모 사업']],
 ['교외','AI 활용 프로젝트','개인프로젝트',['엑셀 자동화','콘텐츠 제작','챗봇·앱','데이터 분석','이미지·영상','학습·정리 도구']]
];
export const PROBLEM_GUIDES=[
 ['협업·갈등','팀원과 맡은 일이 겹치거나 의견이 달랐나요?','의견을 어떻게 확인하고 역할이나 합의를 조정했나요?','실제 합의 내용, 공동 작업물, 동료 반응이 남아 있나요?'],
 ['시간·대기','반복 작업이나 대기가 길어지는 일이 있었나요?','어느 구간에서 시간이 걸리는지 어떻게 확인했나요?','소요 시간이나 작업 순서가 실제로 달라졌나요?'],
 ['고객·이용자 불만','누군가 불편이나 불만을 이야기했나요?','상대의 요구를 어떻게 확인하고 대응했나요?','후속 문의, 반응이나 처리 기록이 있나요?'],
 ['일정·마감','계획보다 진행이 늦어지거나 마감이 겹쳤나요?','어떤 일을 먼저 처리하고 일정이나 역할을 어떻게 바꿨나요?','마감 준수 여부나 완성한 자료가 남아 있나요?'],
 ['기록·데이터','자료가 흩어져 있거나 판단할 근거가 부족했나요?','어떤 자료를 어떤 기준으로 모으고 비교했나요?','정리표, 분석자료, 실제 의사결정에 쓰인 기록이 있나요?'],
 ['비용·낭비','불필요한 지출이나 재작업이 있었나요?','낭비되는 원인을 어떻게 확인하고 대안을 선택했나요?','실제로 줄어든 비용이나 낭비 기록이 있나요?'],
 ['품질·오류','결과물에 실수나 기준 불일치가 있었나요?','오류의 원인을 찾고 어떤 검토 방법을 사용했나요?','수정 기록, 검사 결과, 확인된 피드백이 있나요?'],
 ['매출·전환','관심을 보인 사람이 실제 구매나 신청으로 이어지지 않았나요?','어떤 고객 행동을 확인하고 무엇을 바꿨나요?','동일한 기준의 문의·신청·판매 기록이 있나요?'],
 ['교육·인수인계','다른 사람이 일을 이해하거나 따라 하는 데 어려움이 있었나요?','어떤 설명, 실습 또는 자료를 준비했나요?','실제 이해 여부나 인수인계 후 작업 기록이 있나요?'],
 ['홍보·정보 전달','필요한 정보가 대상에게 잘 전달되지 않았나요?','누가 무엇을 모르는지 확인하고 전달 방법을 바꿨나요?','안내 자료, 실제 질문이나 반응이 남아 있나요?'],
 ['안전·위험','사고나 개인정보 노출 등 위험을 발견했나요?','위험을 확인하고 어떤 예방 조치를 했나요?','점검표, 수정 기록 또는 보고 내역이 있나요?'],
 ['재고·자원 관리','물품, 공간, 장비 등이 부족하거나 관리가 어려웠나요?','필요량이나 사용 상황을 어떻게 확인하고 배분했나요?','재고표, 예약 기록 또는 사용 현황이 남아 있나요?'],
 ['참여·모집','활동 참여나 신청자가 예상보다 적었나요?','대상의 장벽을 확인하고 참여 방법을 어떻게 바꿨나요?','실제 신청·참여 기록이나 반응이 있나요?'],
 ['절차 표준화','사람마다 처리 방법이 달라 혼란이 생겼나요?','공통 기준이나 작업 절차를 어떻게 정리했나요?','가이드, 체크리스트 또는 실제 적용 기록이 있나요?'],
 ['새 제안·기획','기존 방식에 불편이 있거나 새 아이디어가 필요했나요?','어떤 근거로 대안을 제안하고 실행했나요?','제안서, 시범 결과 또는 채택 여부가 남아 있나요?']
].map(([axis,problem,action,result])=>({axis,problem,action,result}));
export const EXPERIENCE_GROUPS=groups.map(([scope,group,category,activities])=>({scope,group,category,activities}));
export function findExperienceGuides(filters={}){
 const words=String(filters.query||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
 return EXPERIENCE_GROUPS.flatMap(g=>g.activities.flatMap(activity=>PROBLEM_GUIDES.map(p=>({...g,activity,...p,title:activity+' · '+p.axis})))).filter(x=>{
   if(filters.axis&&x.axis!==filters.axis)return false;
   if(words.length)return words.every(w=>[x.scope,x.group,x.activity,x.axis,x.problem,x.action,x.result].join(' ').toLowerCase().includes(w));
   return (!filters.scope||x.scope===filters.scope)&&(!filters.group||x.group===filters.group)&&(!filters.activity||x.activity===filters.activity);
 });
}
export function mountExperienceGuide(host,onRecord){
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 host.innerHTML=`<details class="detailsBox" id="jfExperienceGuide" open><summary><b>경험 찾기 · 내 경험이 기억나지 않을 때</b></summary>
 <p class="help">교내·교외 활동이나 문제 유형에서 실제로 했던 일을 떠올려 보세요. 아래 카드는 질문이며 답변이나 성과를 대신 작성하지 않습니다.</p>
 <label>경험 검색 <input id="jfGuideSearch" type="search" placeholder="예: 카페 고객, 발표 일정, AI 데이터"></label>
 <div class="grid2"><label>활동 장소 <select id="jfGuideScope"><option>교내</option><option>교외</option></select></label><label>활동 분류 <select id="jfGuideGroup"></select></label><label>세부 활동 <select id="jfGuideActivity"></select></label><label>문제 유형 <select id="jfGuideAxis"><option value="">전체 문제</option>${PROBLEM_GUIDES.map(p=>`<option>${esc(p.axis)}</option>`).join('')}</select></label></div>
 <div id="jfGuideStatus" class="help" role="status"></div><div id="jfGuideCards" class="grid2"></div>
 <div id="jfGuidePager" class="actions"></div>
 <div id="jfGuideRecord" class="summaryBox" hidden><b id="jfGuideSelected"></b><p class="help">실제로 한 경험의 이름만 적으세요. 저장 후 기존 AI 인터뷰에서 행동과 결과를 확인합니다.</p><label>내 경험 이름 <input id="jfGuideTitle" type="text" maxlength="160" placeholder="예: 카페 아르바이트 고객 응대"></label><div class="actions"><button type="button" id="jfGuideSave" class="btn primary">내 경험 리스트에 추가</button><button type="button" id="jfGuideCancel" class="btn outline">취소</button></div><p id="jfGuideRecordStatus" class="help" role="status"></p></div>
 </details>`;
 const el=id=>host.querySelector('#'+id),scope=el('jfGuideScope'),group=el('jfGuideGroup'),activity=el('jfGuideActivity'),axis=el('jfGuideAxis'),query=el('jfGuideSearch');
 let selected=null,page=0,results=[];
 const opts=(items,hint)=>'<option value="">'+hint+'</option>'+items.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');
 function updateGroups(){group.innerHTML=opts(EXPERIENCE_GROUPS.filter(x=>x.scope===scope.value).map(x=>x.group),'활동 분류 선택');updateActivities()}
 function updateActivities(){activity.innerHTML=opts(EXPERIENCE_GROUPS.find(x=>x.scope===scope.value&&x.group===group.value)?.activities||[],'세부 활동 선택')}
 function showCards(){
  const q=query.value.trim();
  group.disabled=!!q;activity.disabled=!!q;scope.disabled=!!q;
  results=q||activity.value?findExperienceGuides({query:q,scope:scope.value,group:group.value,activity:activity.value,axis:axis.value}):[];
  const size=6,max=Math.max(1,Math.ceil(results.length/size));page=Math.max(0,Math.min(page,max-1));
  el('jfGuideStatus').textContent=q||activity.value?(results.length?results.length+'개 질문 · '+(page+1)+' / '+max+'페이지':'검색 결과가 없습니다. 다른 검색어 또는 문제 유형을 선택하세요.'):'분류와 세부 활동을 선택하거나 검색하세요.';
  el('jfGuideCards').innerHTML=results.slice(page*size,(page+1)*size).map((x,i)=>`<article class="summaryBox" style="min-width:0"><small>${esc(x.scope+' · '+x.group)}</small><h4>${esc(x.title)}</h4><ul><li>${esc(x.problem)}</li><li>${esc(x.action)}</li><li>${esc(x.result)}</li></ul><button type="button" class="btn secondary" data-jf-guide="${i+page*size}">이런 경험이 있었어요</button></article>`).join('');
  el('jfGuidePager').innerHTML=max>1?`<button type="button" class="btn outline" data-guide-page="-1" ${page===0?'disabled':''}>이전</button><button type="button" class="btn outline" data-guide-page="1" ${page>=max-1?'disabled':''}>다음</button>`:'';
 }
 function resetPage(){page=0;showCards()}
 scope.onchange=()=>{updateGroups();resetPage()};group.onchange=()=>{updateActivities();resetPage()};activity.onchange=axis.onchange=query.oninput=resetPage;
 el('jfGuideCards').onclick=e=>{const b=e.target.closest('[data-jf-guide]');if(!b)return;selected=results[Number(b.dataset.jfGuide)];if(!selected)return;el('jfGuideSelected').textContent=selected.title;el('jfGuideRecord').hidden=false;el('jfGuideRecordStatus').textContent='';el('jfGuideTitle').focus()};
 el('jfGuidePager').onclick=e=>{const b=e.target.closest('[data-guide-page]');if(b){page+=Number(b.dataset.guidePage);showCards()}};
 el('jfGuideCancel').onclick=()=>{selected=null;el('jfGuideRecord').hidden=true;el('jfGuideTitle').value=''};
 el('jfGuideSave').onclick=()=>{const title=el('jfGuideTitle').value.trim();if(!selected||!title){el('jfGuideRecordStatus').textContent='내가 실제로 했던 경험의 이름을 입력하세요.';return}const ok=onRecord({title,category:selected.category,guide:{scope:selected.scope,group:selected.group,activity:selected.activity,axis:selected.axis}});el('jfGuideRecordStatus').textContent=ok?'경험 리스트에 추가했습니다. 아래 목록에서 분석할 경험을 고르세요.':'이미 같은 경험이 리스트에 있습니다.';if(ok)el('jfGuideTitle').value=''};
 el('jfGuideTitle').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();el('jfGuideSave').click()}};
 updateGroups();showCards();
}
