import {findExperienceGuides,PROBLEM_GUIDES,EXPERIENCE_GROUPS} from '../experienceGuide.js';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {isInje,portfolioEvidence,portfolioCandidates,emptyPortfolioExperience,planningPrompt,parsePortfolio,designPrompt,visualPrompt,draftPortfolio,jobRequirements,relatedEvidence} from '../injePortfolio.js';
import {kScores,kcaasRows,studentKRecord,xlsx,K_VERSION} from '../kcaasExport.js';
import {portfolioPptx} from '../portfolioPptx.js';
import {portfolioScene,portfolioHtml,designSettings,THEMES,fontCss} from '../portfolioDesign.js';
const measure=items=>({wordingVersion:K_VERSION,items});
const state={profile:{courseCode:'INJE2026',anonCode:'JF26-TEST23'},assessments:{experienceCompetency:{experiences:[{id:'sim1',factChecked:true,title:'고객 리뷰 분류 프로젝트',period:'2026년 9월',role:'데이터 정리 담당',situation:'팀 과제에서 구매 후기 분석',challenge:'후기 60건의 분류 기준 정하기',action:'후기 60건을 가격·소재·배송으로 분류하고 팀원과 중복 기준을 조정함',result:'60건 분류표 완성 및 팀 발표에 활용',evidence:'가상의 분류표와 발표 자료'},{id:'unverified',title:'미확인',action:'미확인'}]}},research:{measurements:{pre:{capturedAt:'2026-09-07',kcaas:measure(Array(12).fill(3))},post:{capturedAt:'2026-12-09',kcaas:measure(Array(12).fill(4))}}}};
const d={job:'브랜드 마케팅',requirements:'고객 반응 데이터 정리 및 콘텐츠 기획',experiences:portfolioEvidence(state),practice:true,theme:'editorial',color:THEMES.editorial.primary,secondary:THEMES.editorial.secondary,font:'이사만루체',headingStyle:'label',iconStyle:'number'};
assert(isInje(state));assert(!isInje({profile:{courseCode:'DONGA2026'}}));assert.equal(d.experiences.length,1);assert.match(planningPrompt(d),/가상 연습용/);
const slide=(kind,experienceId,title,subtitle,blocks,insight,evidence,layout)=>({kind,experienceId,title,subtitle,blocks:blocks.map(([heading,text])=>({heading,text})),insight,evidence,layout});
const plan={slides:[
slide('cover','','고객 반응을 분류해 기획의 근거를 만드는 사람','브랜드 마케팅 지원 포트폴리오 · 가상 대학생',[['고객 분석','후기 60건 분류'],['기획 근거','팀 발표 자료에 분류표 활용']],'근거가 있는 고객 이해부터 시작합니다.','연습용 예시 · 실제 증빙 아님','cover'),
slide('overview','sim1','구매 후기 60건을 읽고 분류 기준을 정했다','2026년 9월 · 팀 과제 · 데이터 정리 담당',[['상황','구매 후기에서 고객 반응을 찾아야 했다.'],['내 역할','가격·소재·배송 기준으로 후기 60건을 직접 분류했다.'],['결과','60건 분류표를 완성해 팀 발표에 사용했다.'],['직무 연결','고객 의견을 콘텐츠 기획의 참고 자료로 활용할 수 있다.']],'고객 의견을 비교할 수 있는 형태로 정리했다.','가상 분류표·발표 자료 위치','overview'),
slide('solution','sim1','분류 기준을 조정하고 발표 자료로 정리했다','문제 – 기준 – 실행 – 결과',[['문제','후기별 비교 기준이 필요했다.'],['판단','가격·소재·배송 세 항목을 기준으로 선택했다.'],['실행','60건을 분류하고 팀원과 중복 기준을 조정했다.'],['결과','분류표 완성 및 발표 활용. 판매 성과는 확인하지 않았다.']],'실제 성과와 직무 적용 가능성을 구분했다.','가상 사례 · 수치와 자료 모두 연습용','process')
],checks:['실제 제출 전 실제 분류표 확인 필요']};
d.plan=parsePortfolio(JSON.stringify(plan),d.experiences);d.confirmed=true;
assert.equal(d.plan.slides.length,3);assert.equal(draftPortfolio(d).slides.length,3);assert.equal(jobRequirements({artifacts:{jdAnalyzer:{selectedId:'x',postings:[{id:'x',jobTitle:d.job,requirements:[{text:'고객 분석'}]}]}}},d.job),'고객 분석');assert.equal(relatedEvidence(state,d).length,0);assert.match(designPrompt(d),/연습용/);assert.throws(()=>parsePortfolio(JSON.stringify({slides:plan.slides.slice(1)}),d.experiences));assert.throws(()=>parsePortfolio(JSON.stringify({...plan,slides:plan.slides.map((x,i)=>i===1?{...x,experienceId:'wrong'}:x)}),d.experiences));
const scenes=d.plan.slides.map((s,i)=>portfolioScene(d,s,i));
assert.deepEqual(scenes.map(x=>x.kind),['cover','overview','process']);
assert.equal(scenes[0].font,'Gong Gothic');
assert(scenes.flatMap(x=>x.shapes).every(x=>x.x>=0&&x.y>=0&&x.x+x.w<=1280.01&&x.y+x.h<=720.01));
assert(scenes.every(sc=>sc.shapes.some(x=>x.type==='text'&&x.text==='연습용 가상 경험')));
assert.notDeepEqual(portfolioScene({...d,color:'#123456'},d.plan.slides[0],0),scenes[0]);
const kv={url:'data:image/jpeg;base64,AA==',width:1600,height:900};
const withKey={...d,keyVisual:kv};
assert.match(visualPrompt(d),/브랜드 마케팅/);assert.match(visualPrompt(d),/고객 리뷰 분류 프로젝트/);assert.match(visualPrompt(d),/#4B287C/);
assert.match(visualPrompt(d),/실제 경험 증빙이 아닙니다/);
assert.equal(portfolioScene(withKey,d.plan.slides[0],0).shapes.filter(x=>x.type==='image').length,1);
assert.equal(portfolioScene(withKey,d.plan.slides[1],1).shapes.filter(x=>x.type==='image').length,0);
assert.match(portfolioHtml(withKey),/alt="AI 생성 키비주얼 · 실제 증빙 아님"/);
assert(!portfolioHtml(d).includes('AI 생성 키비주얼'));
const keyPptx=Buffer.from(await portfolioPptx(withKey).arrayBuffer());
assert(keyPptx.includes(Buffer.from('jf-keyvisual-1-')));
assert(keyPptx.includes(Buffer.from('AI 생성 키비주얼 · 실제 증빙 아님')));
assert.match(portfolioHtml(d),/data-layout="process"/);assert.match(portfolioHtml(d),/Gong Gothic/);
assert.match(designPrompt(d),/HTML/);assert.match(designPrompt(d),/Regular\/Bold/);
assert.match(fontCss([{weight:400,url:'data:font/otf;base64,AA=='}]),/@font-face/);
assert.equal(fontCss([{weight:400,url:'javascript:alert(1)'}]),'');
const record=studentKRecord(state),rows=kcaasRows([record]);assert.equal(rows[0].변화_전체,1);assert.equal(rows[0].PRE_Q12,3);assert.equal(rows[0].POST_Q12,4);assert.equal(kScores({wordingVersion:K_VERSION,items:Array(12).fill(6)}),null);
assert.equal(kcaasRows([{...record,pre_measurements:null}])[0].변화_전체,null);
if(process.env.JOBFIT_SIM_DIR){const dir=process.env.JOBFIT_SIM_DIR;await writeFile(dir+'/JOBFIT_INJE_디자인개선_포트폴리오.html',portfolioHtml(d));await writeFile(dir+'/scene.json',JSON.stringify(scenes));await writeFile(dir+'/JOBFIT_INJE_디자인개선_포트폴리오.pptx',Buffer.from(await portfolioPptx(d).arrayBuffer()));await writeFile(dir+'/JOBFIT_INJE_가상학생_PRE_POST.xlsx',Buffer.from(await xlsx(rows).arrayBuffer()));}
assert.equal(jobRequirements({artifacts:{jobExplorer:{candidates:[{id:'j1',title:'품질관리'}],targetCombos:[{id:'t1',jobId:'j1',priority:1}]},jobDeepDive:{targetAnalyses:{t1:{jobTable:{tasks:'시료 검사'}}}}}},'품질관리'),'시료 검사');
assert.match(portfolioHtml(d,[],{printControls:true}),/id="jfPrintAgain"/);
assert.doesNotMatch(portfolioHtml(d),/id="jfPrintAgain"/);
assert.equal(PROBLEM_GUIDES.length,15);
assert.equal(EXPERIENCE_GROUPS.flatMap(x=>x.activities).length,58);
assert.equal(findExperienceGuides().length,870);
assert.equal(findExperienceGuides({scope:'교외',group:'아르바이트',activity:'카페'}).length,15);
assert.equal(findExperienceGuides({query:'카페 고객',axis:'고객·이용자 불만'}).length,1);
assert(findExperienceGuides().every(x=>x.problem.endsWith('?')&&x.action.endsWith('?')&&x.result.endsWith('?')));
console.log('PASS INJE portfolio structure, practice labels, source filtering, K-CAAS valid pair and missing PRE');

const bridge=structuredClone(state);
bridge.assessments.experienceCompetency.inventory=[{id:'name-only',title:'교육 프로젝트',category:'팀프로젝트'},{id:'same',title:state.assessments.experienceCompetency.experiences[0].title}];
bridge.assessments.experienceCompetency.draft={title:'교육 프로젝트',category:'팀프로젝트',action:'실습 순서를 설명함',factChecked:true};
const original=structuredClone(bridge);
const bridged=portfolioCandidates(bridge);
assert.equal(bridged.length,2);assert.equal(bridged[1].id,'inventory-name-only');assert.equal(bridged[1].action,'실습 순서를 설명함');assert.equal(bridged[1].verified,false);
assert.deepEqual(bridge,original);
bridge.assessments.experienceCompetency.draft=null;
assert.equal(portfolioCandidates(bridge)[1].action,'');
console.log('PASS STEP 3 named inventory and draft bridge: source preservation and unverified label');

assert(emptyPortfolioExperience({id:'manual-1',title:'',action:'',verified:false}));
assert(!emptyPortfolioExperience({id:'manual-1',title:'',role:'기존 역할',verified:false}));
assert(!emptyPortfolioExperience({id:'manual-1',title:'',action:'',verified:false},['manual-1']));
assert(!emptyPortfolioExperience({id:'manual-1',title:'',action:'',verified:false},[],{slides:[{experienceId:'manual-1'}]}));
assert(!emptyPortfolioExperience({id:'manual-1',title:'',custom:'보존'}));
assert(!emptyPortfolioExperience({id:'qa1',title:'',verified:false}));
console.log('PASS only empty manual portfolio slots are eligible for reuse');
