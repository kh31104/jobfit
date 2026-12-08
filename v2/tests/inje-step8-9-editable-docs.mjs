import {chromium} from 'playwright';

const base=process.env.JOBFIT_TEST_URL||'http://127.0.0.1:8765/v2/';
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const key='jobfit:v2:learner';
const seed=()=>({
  version:2.2,activeStep:7,mode:'full',
  profile:{anonCode:'JF26-EDIT-DOC',courseCode:'INJE2026',major:'경영학과'},
  assessments:{experienceCompetency:{experiences:[{id:'ex1',title:'리뷰 분석',action:'고객 리뷰 30건을 분류했다.',result:'분류표를 작성했다.',evidence:'분류표',factChecked:true,rawVoice:'분류 기준을 정하고 직접 정리했다.'}]}},
  artifacts:{
    jdAnalyzer:{postings:[{id:'jd1',company:'가상기업',jobTitle:'브랜드 마케팅',rawPosting:'리뷰 분석',requirements:[{id:'r1',text:'고객 데이터 분석',level:'필수'}],gates:[],gateReviewed:true}],selectedId:'jd1'},
    careerAssets:{assets:[{id:'asset1',experienceId:'ex1',experienceTitle:'리뷰 분석',requirementId:'r1',requirement:'고객 데이터 분석',evidenceLevel:'A · 직접 증거',factCheck:'검증완료',sourceExperienceFactChecked:true,proof:'고객 리뷰 30건 분류',fact:'분류표',jobLink:'고객 데이터 분류 경험'}]},
    resumeLab:{items:[],forms:{standard:{},ncs:{},blind:{}},optionalDocument:{type:'none',experience:{},career:{}}},
    coverLetterLab:{questions:[]}
  }
});
const browser=await chromium.launch({headless:true});
let failed=false;
for(const width of [1280,390]){
  const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.goto(base+'?course=INJE2026',{waitUntil:'networkidle'});
    await page.evaluate(({key,seed})=>localStorage.setItem(key,JSON.stringify(seed)),{key,seed:seed()});
    await page.reload({waitUntil:'networkidle'});
    await page.locator('#resumeTemplateLab').waitFor();
    assert(await page.locator('#stepRoot .progress + #resumeTemplateLab').count()===1,'INJE STEP 8 must open directly with resume template selection');
    assert(await page.locator('#resumeTemplateTabs + #resumeTemplateForm').count()===1,'Selecting a resume template must show its input form directly');
    assert(await page.locator('#resumeEvidenceImport,#resumeAutoImport,#resumePriorDetails').count()===0,'Deprecated import and add-experience panels must be removed');
    assert(!await page.locator('#resumeFormExtraHelp').evaluate(el=>el.open),'Extra form explanation must start closed');
    assert((await page.locator('#resumeTemplateLab > h3').textContent()).startsWith('1. 이력서 작성'),'Stage 1 heading missing');
    assert((await page.locator('#resumeAiReview > h3').textContent()).startsWith('2. AI 검토 · 직접 수정 (선택)'),'Stage 2 heading missing');
    assert((await page.locator('#resumePreviewLab > h3').textContent()).startsWith('3. 이력서 완성 · PDF 저장'),'Stage 3 heading missing');
    assert(await page.locator('.resumeReadable > .block').count()===3,'INJE STEP 8 must show three primary stage blocks');
    assert(!await page.locator('#resumeTargetingDisclosure').evaluate(el=>el.open),'Targeting options must be collapsed initially');
    assert(await page.locator('#resumeOptionalDocsDisclosure').count()===1,'Optional experience/career document area must remain at bottom');
    assert(await page.locator('#resumeGoReview').count()===1&&await page.locator('#resumeGoPdf').count()===1,'Stage navigation buttons missing');
    assert(await page.locator('#resumeGate').count()===0,'Removed evidence summary is still rendered');
    assert(await page.locator('[data-resume-template]').count()===3,'Three resume templates are required');
    assert(await page.locator('[data-application-mode="targeted"]').count()===1,'Targeted application mode missing');
    assert(await page.locator('[data-application-mode="search"]').count()===1,'Find JD option missing');
    await page.locator('#resumeTargetingDisclosure > summary').click();
    await page.locator('[data-application-mode="search"]').click();
    assert(await page.locator('#resumeFindJdPanel a[target="_blank"]').count()===5,'Private/public job search links missing');
    assert((await page.locator('#resumeJdSearchPrompt').inputValue()).includes('경영학과'),'Search prompt did not use existing major');
    await page.locator('#resumeFindJdPanel details summary').click();
    await page.locator('#copyResumeJdSearchPrompt').click();
    assert((await page.locator('#resumeAiIntakePanel').textContent()).includes('관심 산업'),'Missing industry should trigger a student question');
    assert(!(await page.locator('#resumeAiIntakePanel').textContent()).includes('전공이 무엇인가요?'),'Known major was asked again');
    await page.locator('[data-ai-intake-answer="industry"]').fill('콘텐츠·미디어');
    await page.locator('[data-ai-intake-apply]').click();
    assert(await page.locator('#resumeAiIntakePanel').count()===0,'Answered search questions must close');
    assert(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.resumeLab.aiIntakeAnswers.search.industry,key)==='콘텐츠·미디어','Student search answer was not saved');
    assert((await page.locator('#resumeJdSearchPrompt').inputValue()).includes('콘텐츠·미디어'),'Search prompt was not rebuilt with student answer');
    const companyBefore=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.resumeLab.targetCompany||'',key);
    await page.locator('[data-resume-bind="resumeJobSearchDraft.company"]').fill('탐색기업');
    await page.locator('[data-resume-bind="resumeJobSearchDraft.job"]').fill('디지털 마케팅');
    await page.locator('[data-resume-bind="resumeJobSearchDraft.url"]').fill('https://example.org/jobs/1');
    await page.locator('[data-resume-bind="resumeJobSearchDraft.details"]').fill('고객 데이터 분석');
    assert(await page.evaluate(key=>(JSON.parse(localStorage.getItem(key)).artifacts.resumeLab.targetCompany||''),key)===companyBefore,'Exploration must not overwrite resume until confirmed');
    await page.locator('#resumeApplyFoundJD').click();
    assert(await page.locator('[data-resume-bind="targetCompany"]').inputValue()==='탐색기업','Selected posting company was not applied');
    assert(await page.locator('[data-resume-bind="forms.standard.targetJob"]').inputValue()==='디지털 마케팅','Selected posting job was not reflected in resume');
    assert(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.resumeLab.resumeSearchSourceUrl,key)==='https://example.org/jobs/1','Selected posting source URL missing');

    await page.locator('[data-application-mode="general"]').click();
    assert((await page.locator('#resumeTargetMode').innerText()).includes('일반 이력서 작성'),'General mode notice missing');
    assert(await page.locator('[data-resume-bind="targetCompany"]').count()===0,'General mode must not demand employer');
    await page.locator('#refreshResumePreview').click();
    assert(!(await page.locator('#resumeA4Preview').innerText()).includes('브랜드 마케팅'),'General resume leaked previously selected JD job');
    await page.locator('[data-application-mode="targeted"]').click();
    await page.locator('[data-resume-bind="targetCompany"]').fill('테스트기업');
    await page.locator('[data-resume-bind="targetJDText"]').fill('고객 데이터 분석 업무');
    await page.locator('#previewResumeReviewPrompt').click();
    const reviewPrompt=await page.locator('#resumeReviewPromptText').inputValue();
    assert(reviewPrompt.includes('고객 데이터 분석 업무')&&reviewPrompt.includes('이력서 검토자'),'AI review prompt missing JD or review criteria');
    assert(reviewPrompt.includes('지원직무 반영 점검'),'AI review must explicitly examine job-description alignment');
    assert(reviewPrompt.includes('정보 부족 시 질문부터'),'Review preview must instruct the AI to ask questions instead of inventing details');
    await page.locator('#copyResumeReviewPrompt').click();
    const intakeShown=await page.locator('#resumeAiIntakePanel').count();
    assert(intakeShown===1,'Review question panel missing: '+JSON.stringify(await page.evaluate(key=>{const d=JSON.parse(localStorage.getItem(key)).artifacts.resumeLab;return {form:d.forms.standard,items:d.items,answers:d.aiIntakeAnswers,summary:d.summary};},key)));
    assert((await page.locator('#resumeAiIntakePanel').textContent()).includes('이력서에서 특히 확인할 경험'),'Review must ask about missing actual experience evidence');
    await page.locator('[data-ai-intake-answer="focus"]').fill('고객 리뷰 분석 과정에서 내가 직접 수행한 업무');
    await page.locator('[data-ai-intake-apply]').click();
    assert(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.resumeLab.aiIntakeAnswers['review_standard_targeted'].focus.includes('직접 수행'),key),'Review answer not retained');
    assert(!reviewPrompt.includes('JF26-EDIT-DOC'),'AI review prompt must not expose user identity code');
    await page.locator('#resumeReviewFeedback').fill('검토 결과: 활동기간 확인 필요');
    await page.locator('[data-resume-template="ncs"]').click();
    assert(await page.locator('#resumeReviewFeedback').inputValue()==='','Review feedback leaked across resume templates');
    await page.locator('[data-resume-template="standard"]').click();
    assert((await page.locator('#resumeReviewFeedback').inputValue()).includes('활동기간'),'Saved review feedback missing after template switch');
    await page.locator('[data-resume-bind="forms.standard.targetJob"]').fill('마케팅');
    await page.locator('[data-resume-template="ncs"]').click();
    await page.locator('[data-resume-template="standard"]').click();
    assert(await page.locator('[data-resume-bind="forms.standard.targetJob"]').inputValue()==='마케팅','Template switching erased manual entry');
    await page.locator('#backToResumeForm').click();
    await page.locator('[data-resume-bind="forms.standard.targetJob"]').fill('디지털 마케팅');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('resumeAiReview')));
    await page.locator('#redoResumeReview').click();
    assert((await page.locator('#resumeAiReview > h3').textContent()).startsWith('2.'),'AI review section number changed after re-review');
    const secondPrompt=await page.locator('#resumeReviewPromptText').inputValue();
    assert(secondPrompt.includes('디지털 마케팅'),'AI re-review did not include student-edited resume');
    assert((await page.locator('#resumeReviewRoundStatus').innerText()).includes('2회'),'Second AI review was not counted');
    assert(await page.locator('#resumeReviewFeedback').inputValue()==='','Old review feedback was not separated from new review');
    await page.locator('#resumeReviewHistory summary').click();
    assert((await page.locator('#resumeReviewHistory').innerText()).includes('활동기간 확인 필요'),'Previous review feedback history was lost');
    await page.locator('#resumeReviewFeedback').fill('2차 검토 결과: 수정 사항 확인 완료');
    await page.locator('#goToResumePdf').click();
    assert(await page.locator('#printResumeOnly').count()===1,'Optional PDF control missing');
    assert((await page.locator('#resumeReviewRoundStatus').textContent()).includes('2회'),'PDF choice incorrectly changed AI review state');

    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('resumeTemplateLab')));
    await page.locator('#resumeAdvancedDisclosure summary').click();
    await page.locator('#copyPrompt').click();
    assert(await page.locator('#resumeAiIntakePanel [data-ai-intake-answer="action"]').count()===1,'Resume bullet must ask for missing personal action');
    await page.locator('[data-ai-intake-answer="experience"]').fill('학생 프로젝트');
    await page.locator('[data-ai-intake-answer="action"]').fill('자료 20건을 직접 분류');
    await page.locator('[data-ai-intake-answer="result"]').fill('분류표');
    await page.locator('[data-ai-intake-apply]').click();
    assert(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.resumeLab.aiIntakeAnswers.bullet.action.includes('직접 분류'),key),'Resume bullet answer was not saved');
    assert(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.resumeLab.items.length===0,key),'Guided AI answers must not create verified resume items');
    await page.selectOption('#assetId','asset1');
    await page.selectOption('#section',{label:'프로젝트'});
    await page.locator('#rawBullet').fill('리뷰 분석 원문');
    await page.locator('#finalBullet').fill('리뷰 30건 직접 분류');
    await page.locator('#factChecked').check();
    await page.locator('#addItem').click();
    assert(await page.locator('#resumeItems [data-edit]').count()===1,'Resume item not saved');
    const before=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.resumeLab.items[0].id,key);
    await page.locator('#resumeItems [data-edit]').click();
    assert(!(await page.locator('#factChecked').isChecked()),'Existing resume fact check was improperly inherited');
    await page.locator('#finalBullet').fill('리뷰 30건 기준별 분류 및 표 작성');
    await page.locator('#factChecked').check();
    await page.locator('#addItem').click();
    const resume=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.resumeLab,key);
    assert(resume.items.length===1&&resume.items[0].id===before,'Editing duplicated resume row');
    assert(resume.items[0].finalBullet.includes('기준별 분류')&&resume.items[0].status==='final-ready','Resume updated bullet not final-ready');

    await page.locator('#resumeOptionalDocsDisclosure summary').click();
    await page.locator('[data-resume-doc="experience"]').click();
    assert(await page.locator('#copyResumeOptionalAiPrompt').count()===1,'Experience description needs an AI drafting action');
    await page.locator('#copyResumeOptionalAiPrompt').click();
    assert(await page.locator('#resumeAiIntakePanel [data-ai-intake-answer="period"]').count()===0,'Limit initial questions to three relevant missing facts');
    assert((await page.locator('#resumeAiIntakePanel').textContent()).includes('직접 수행한 행동'),'Experience draft should ask missing actions');
    await page.locator('[data-ai-intake-skip]').click();
    assert(await page.locator('#resumeAiIntakePanel').count()===0,'Unknown experience details must not block drafting');
    await page.locator('#resumeOptionalAiAnswer').fill('[경험명]\nAI 경험기술서 초안\n[내 행동]\n소비자 리뷰 30건을 기준별로 직접 분류\n[결과·근거]\n분류표 작성\n[지원직무 연결]\n고객 데이터 분석 업무와 연결');
    await page.locator('#applyResumeOptionalAi').click();
    assert((await page.locator('[data-resume-bind="optionalDocument.experience.action"]').inputValue()).includes('30건'),'AI experience action was not imported into an editable field');
    assert(!(await page.locator('[data-resume-bind="optionalDocument.experience.factChecked"]').isChecked()),'AI draft was incorrectly marked fact-checked');
    assert((await page.locator('[data-resume-bind="optionalDocument.experience.jobLink"]').inputValue()).includes('고객 데이터 분석'),'AI draft did not preserve target-job link');
    await page.locator('[data-resume-bind="optionalDocument.experience.title"]').fill('경험기술서 실습');
    await page.locator('[data-resume-section="experience-doc-evidence"] summary').click();
    await page.locator('[data-resume-bind="optionalDocument.experience.action"]').fill('리뷰를 실제로 분류함');
    await page.locator('[data-resume-bind="optionalDocument.experience.factChecked"]').check();
    assert(await page.locator('#printExperienceOnly').count()===1,'Separate experience PDF option missing');
    const popupPromise=page.waitForEvent('popup');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('resumePreviewLab')));
    await page.locator('#resumeOtherPdfOptions summary').click();
    await page.locator('#printExperienceOnly').click();
    const popup=await popupPromise;
    await popup.locator('body').waitFor();
    assert((await popup.locator('body').innerText()).includes('경험기술서 실습'),'Separate PDF missed saved experience');
    await popup.close();
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('resumeTemplateLab')));
    await page.locator('[data-resume-doc="career"]').click();
    assert(await page.locator('#copyResumeOptionalAiPrompt').count()===1,'Career description must expose its AI drafting prompt');
    assert((await page.locator('#resumeOptionalAiHelp').textContent()).includes('담당업무'),'Career drafting guidance must explain duties and outcomes');
    await page.locator('#copyResumeOptionalAiPrompt').click();
    assert(await page.locator('#resumeAiIntakePanel [data-ai-intake-answer="company"]').count()===1,'Career prompt should ask for missing employer');
    await page.locator('[data-ai-intake-answer="company"]').fill('실습기관');
    await page.locator('[data-ai-intake-skip]').click();
    assert(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.resumeLab.optionalDocument.career.factChecked!==true,key),'Skipping questions must not mark career facts verified');
    await page.locator('[data-resume-doc="experience"]').click();

    await page.reload({waitUntil:'networkidle'});
    await page.locator('#resumeTemplateLab').waitFor();
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('resumeAiReview')));
    assert(await page.locator('[data-resume-bind="forms.standard.targetJob"]').inputValue()==='디지털 마케팅','Student-edited resume lost on reload');
    assert(await page.locator('[data-resume-bind="targetCompany"]').inputValue()==='테스트기업','Target company lost on reload');
    assert((await page.locator('#resumeReviewFeedback').inputValue()).includes('2차 검토'),'Second review feedback lost on reload');
    assert((await page.locator('#resumeReviewRoundStatus').innerText()).includes('2회'),'Re-review history did not survive reload');
    await page.locator('#resumeReviewHistory summary').click();
    assert((await page.locator('#resumeReviewHistory').innerText()).includes('활동기간 확인 필요'),'First review feedback not preserved on reload');
    assert((await page.locator('[data-resume-bind="targetJDText"]').inputValue()).includes('고객 데이터 분석 업무'),'Target JD text lost on reload');
    const oldAssessment=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).assessments.experienceCompetency.experiences[0].action,key);
    assert(oldAssessment==='고객 리뷰 30건을 분류했다.','Upstream experience overwritten');

    await page.evaluate(key=>{const s=JSON.parse(localStorage.getItem(key));s.activeStep=8;localStorage.setItem(key,JSON.stringify(s));},key);
    await page.reload({waitUntil:'networkidle'});
    await page.locator('#question').waitFor();
    await page.evaluate(()=>{for(const id of ['coverQuestionAdvanced','coverEvidenceOptional','coverDraftOptional','coverAiReviewDisclosure']){const panel=document.getElementById(id);if(panel)panel.open=true;}});
    await page.locator('#question').fill('고객 데이터를 분석한 경험은?');
    await page.locator('#intent').fill('실제 분석 경험 확인');
    await page.selectOption('#requirementId','r1');
    await page.locator('[data-asset="asset1"]').check();
    await page.locator('#rawAnswer').fill('분류 기준을 직접 수립');
    await page.locator('#draft').fill('고객 리뷰 분석 초안');
    await page.locator('#finalAnswer').fill('고객 리뷰 30건을 직접 분류했습니다.');
    await page.locator('#factChecked').check();
    await page.locator('#addQuestion').click();
    assert(await page.locator('[data-cover-edit]').count()===1,'Cover question not saved');
    const coverBefore=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.coverLetterLab.questions[0].id,key);
    await page.locator('[data-cover-edit]').click();
    assert(!(await page.locator('#factChecked').isChecked()),'Existing cover fact check was improperly inherited');
    await page.locator('#finalAnswer').fill('고객 리뷰 30건을 기준별로 직접 분류했습니다.');
    await page.locator('#factChecked').check();
    await page.locator('#addQuestion').click();
    const cover=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.coverLetterLab,key);
    assert(cover.questions.length===1&&cover.questions[0].id===coverBefore,'Editing duplicated cover question');
    assert(cover.questions[0].finalAnswer.includes('기준별로')&&cover.questions[0].status==='final-ready','Cover final not saved');
    // 학생 관점: WHY/HOW/CAN 안내와 AI 검토→수정→재검토 이력을 확인한다.
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('question')?.closest('.block')));
    await page.selectOption('#questionType','WHY');
    assert((await page.locator('#coverTypeGuide').innerText()).includes('PREP'),'WHY guide missing PREP');
    await page.selectOption('#questionType','HOW');
    assert((await page.locator('#coverTypeGuide').innerText()).includes('STAR'),'HOW guide missing STAR');
    await page.selectOption('#questionType','CAN');
    assert((await page.locator('#coverTypeGuide').innerText()).includes('두괄식'),'CAN guide missing conclusion-first STAR');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('coverAiReview')));
    await page.selectOption('#coverReviewQuestion',coverBefore);
    await page.locator('#copyCoverReview').click();
    assert((await page.locator('#coverReviewPrompt').inputValue()).includes('고객 리뷰 30건'),'Review prompt missing student answer');
    await page.locator('#coverReviewFeedback').fill('본인이 직접 한 행동을 보강해 주세요.');
    await page.locator('#saveCoverReviewFeedback').click();
    await page.locator('#coverReviewRevision').fill('고객 리뷰 30건을 기준별로 직접 분류했습니다. 분류 기준표도 작성했습니다.');
    await page.locator('#applyCoverRevision').click();
    const revised=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.coverLetterLab.questions[0],key);
    assert(!revised.factChecked&&revised.status==='draft','Student revision must reset fact check');
    await page.locator('#redoCoverReview').click();
    assert((await page.locator('#coverReviewPrompt').inputValue()).includes('직전 AI 검토 의견'),'Re-review prompt lost previous feedback');
    await page.locator('#coverReviewFeedback').fill('수정본 확인. 경험 근거와 최종 대조하세요.');
    await page.locator('#saveCoverReviewFeedback').click();
    const reviewStore=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.coverLetterLab.reviewHistory,key);
    assert(reviewStore[coverBefore]?.length===2,'Two review rounds not saved');
    await page.reload({waitUntil:'networkidle'});
    await page.evaluate(()=>{for(const id of ['coverQuestionAdvanced','coverEvidenceOptional','coverDraftOptional','coverAiReviewDisclosure']){const panel=document.getElementById(id);if(panel)panel.open=true;}});
    assert((await page.locator('#coverReviewFeedback').inputValue()).includes('수정본 확인'),'Second review feedback lost on reload');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('questionList')?.closest('.block')));
    await page.locator('[data-cover-edit]').click();
    assert(!(await page.locator('#factChecked').isChecked()),'Review revision incorrectly inherited fact check');
    await page.locator('#factChecked').check();
    await page.locator('#addQuestion').click();
    assert(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.coverLetterLab.questions[0].status,key)==='final-ready','Final ready not restored after student recheck');

    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('questionList')?.closest('.block')));
    const downloadPromise=page.waitForEvent('download');
    await page.locator('[data-cover-txt]').click();
    const dl=await downloadPromise;
    assert(dl.suggestedFilename().endsWith('.txt'),'Per-question TXT did not download');

    await page.evaluate(key=>{const s=JSON.parse(localStorage.getItem(key));s.activeStep=11;localStorage.setItem(key,JSON.stringify(s));},key);
    await page.reload({waitUntil:'networkidle'});
    await page.locator('#injeLegacyTab').click();
    await page.locator('#portfolioPrint').waitFor();
    assert((await page.locator('#portfolioPrint').innerText()).includes('기준별로 직접 분류했습니다.'),'Edited cover final not forwarded to portfolio');
    await page.evaluate(key=>{
      const state=JSON.parse(localStorage.getItem(key));
      state.activeStep=7;
      state.artifacts.jdAnalyzer={postings:[],selectedId:''};
      state.artifacts.careerAssets={assets:[]};
      state.artifacts.resumeLab={items:[],forms:{standard:{},ncs:{},blind:{}},optionalDocument:{type:'none',experience:{},career:{}}};
      localStorage.setItem(key,JSON.stringify(state));
    },key);
    await page.reload({waitUntil:'networkidle'});
    await page.locator('#resumeTemplateLab').waitFor();
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('resumeTemplateLab')));
    assert((await page.locator('#resumeTargetMode').textContent()).includes('일반 이력서 작성'),'General mode without JD must work');
    await page.locator('[data-resume-bind="forms.standard.nameKo"]').fill('일반 학생');
    await page.evaluate(()=>{
      window.JobfitStepAccordion?.openBlock?.(document.getElementById('resumeTemplateLab'));
      const certifications=document.querySelector('[data-resume-section="standard-certifications"]');
      if(certifications)certifications.open=true;
    });
    await page.locator('[data-resume-bind="forms.standard.certifications.r0.name"]').fill('컴퓨터활용능력');
    await page.locator('[data-resume-bind="forms.standard.certifications.r0.score"]').fill('2급');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('resumePreviewLab')));
    await page.locator('#refreshResumePreview').click();
    assert((await page.locator('#resumeA4Preview').innerText()).includes('일반 학생'),'Resume PDF preview without JD or career assets failed');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('resumeAiReview')));
    await page.locator('#previewResumeReviewPrompt').click();
    const generalReviewPrompt=await page.locator('#resumeReviewPromptText').inputValue();
    assert(generalReviewPrompt.includes('기업·직무 미지정 일반형'),'General AI review prompt missing');
    assert(!generalReviewPrompt.includes('일반 학생'),'AI prompt must not include name');
    assert(generalReviewPrompt.includes('"nameKo": "[개인정보 제외]"'),'Personal applicant name must remain redacted');
    assert(generalReviewPrompt.includes('"name": "컴퓨터활용능력"'),'Qualification name must not be redacted');
    assert(generalReviewPrompt.includes('"score": "2급"'),'Qualification grade must remain available for review');
    // STEP 9 학생 관점: 앞 단계에 채용공고/역량 카드가 없어도 초안을 작성·재수정할 수 있다.
    // 이 경로는 기존 경험·이력서를 덮어쓰거나 검증되지 않은 초안을 Final Ready로 표시하지 않는다.
    const beforeCoverFallback=await page.evaluate(key=>{
      const st=JSON.parse(localStorage.getItem(key));return {
        exp:JSON.stringify(st.assessments.experienceCompetency.experiences),
        resume:JSON.stringify(st.artifacts.resumeLab),
        jd:JSON.stringify(st.artifacts.jdAnalyzer)
      };
    },key);
    await page.evaluate(key=>{
      const st=JSON.parse(localStorage.getItem(key));st.activeStep=8;
      st.artifacts.coverLetterLab={questions:[],practiceMode:false};
      localStorage.setItem(key,JSON.stringify(st));
    },key);
    await page.reload({waitUntil:'networkidle'});
    await page.locator('#question').waitFor({state:'attached'});
    await page.evaluate(()=>{for(const id of ['coverQuestionAdvanced','coverEvidenceOptional','coverDraftOptional','coverAiReviewDisclosure']){const panel=document.getElementById(id);if(panel)panel.open=true;}});
    const studentCopy=await page.locator('#stepRoot').textContent();
    for(const word of ['채용공고에서 요구하는 업무·역량','자기소개서에 사용할 경험 선택','AI에게 경험 질문받기','내가 실제로 한 일']){
      assert(studentCopy.includes(word),'INJE STEP 9 student label missing: '+word);
    }
    assert(!studentCopy.includes('${prevEvidenceStep}'),'Template variable leaked to student UI');
    assert(await page.locator('[data-asset="inje_step3_ex1"]').count()===1,'STEP 3 experience was not offered as draft material');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('question')?.closest('.block')));
    await page.selectOption('#requirementId','__manual');
    await page.locator('#manualRequirement').fill('고객 데이터 분석');
    await page.locator('#question').fill('마케팅 직무와 관련된 경험은 무엇인가요?');
    await page.locator('#intent').fill('직무 관련 경험과 직접 행동을 확인');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.querySelector('[data-asset="inje_step3_ex1"]')?.closest('.block')));
    await page.locator('[data-asset="inje_step3_ex1"]').check();
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('rawAnswer')?.closest('.block')));
    await page.locator('#rawAnswer').fill('리뷰 30건을 기준별로 직접 분류하고 기록했습니다.');
    await page.locator('#draft').fill('리뷰를 분류한 경험을 기반으로 고객 관점을 확인했습니다.');
    await page.locator('#addQuestion').click();
    const afterDraft=await page.evaluate(key=>{
      const st=JSON.parse(localStorage.getItem(key));
      return {question:st.artifacts.coverLetterLab.questions[0],
        exp:JSON.stringify(st.assessments.experienceCompetency.experiences),
        resume:JSON.stringify(st.artifacts.resumeLab),
        jd:JSON.stringify(st.artifacts.jdAnalyzer)};
    },key);
    assert(afterDraft.question?.status==='draft','Manual JD fallback must remain a draft');
    assert(afterDraft.question?.requirement==='고객 데이터 분석','Manual job requirement was not saved');
    assert(afterDraft.exp===beforeCoverFallback.exp,'Existing STEP 3 experience was overwritten');
    assert(afterDraft.resume===beforeCoverFallback.resume,'Existing STEP 8 resume was overwritten');
    assert(afterDraft.jd===beforeCoverFallback.jd,'Existing JD was overwritten');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('questionList')?.closest('.block')));
    await page.locator('[data-cover-pdf]').click();
    assert((await page.locator('#status').innerText()).includes('최종 답변과 사실 확인'),'Unverified draft must not export as final PDF');
    await page.reload({waitUntil:'networkidle'});
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('questionList')?.closest('.block')));
    await page.locator('[data-cover-edit]').click();
    assert(await page.locator('#manualRequirement').inputValue()==='고객 데이터 분석','Manual requirement lost after reload');
    assert(await page.locator('#rawAnswer').inputValue()==='리뷰 30건을 기준별로 직접 분류하고 기록했습니다.','Student draft lost after reload');
    await page.locator('#rawAnswer').fill('고객 리뷰 30건을 직접 분류하고 표로 정리했습니다.');
    await page.locator('#addQuestion').click();
    const changed=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).artifacts.coverLetterLab.questions,key);
    assert(changed.length===1&&changed[0].rawAnswer.includes('표로 정리'),'Edited draft did not replace previous draft');
    // 학생 관점: 지원기업 미정 연습본을 만들고 저장·수정 후에도 원자료를 지킨다.
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('coverModeBlock')));
    await page.locator('[name="coverWorkMode"][value="practice"]').check();
    await page.locator('#practiceTargetJob').fill('브랜드 마케팅');
    await page.locator('[data-cover-type="WHY"]').click();
    assert(await page.locator('#questionType').inputValue()==='WHY','Sample question type missing');
    assert((await page.locator('#coverTypeGuide').innerText()).includes('PREP'),'Practice WHY guide missing');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('rawAnswer')?.closest('.block')));
    await page.locator('#rawAnswer').fill('고객 리뷰를 분류하는 과제가 흥미로워 마케팅 직무를 알아보고 있습니다.');
    await page.locator('#draft').fill('고객 리뷰 분류 경험을 바탕으로 마케팅 직무에 관심이 있습니다.');
    await page.locator('#addQuestion').click();
    const practiceState=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    const practiceQ=practiceState.artifacts.coverLetterLab.questions.at(-1);
    assert(practiceState.artifacts.coverLetterLab.questions.length===2,'Practice deleted earlier draft');
    assert(practiceQ.practiceMode===true&&practiceQ.status==='draft'&&!practiceQ.company,'Practice must remain draft without company');
    assert(practiceQ.questionType==='WHY'&&practiceQ.jobTitle==='브랜드 마케팅','Practice type/target job lost');
    const practiceId=practiceQ.id;
    await page.locator('#coverAiReviewDisclosure').evaluate(el=>el.open=true);
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('coverAiReview')));
    await page.locator('#coverReviewQuestion').selectOption(practiceId);
    assert((await page.locator('#coverReviewPrompt').inputValue()).includes('실제 채용공고 없음'),'Practice AI review should not invent posting');
    await page.reload({waitUntil:'networkidle'});
    assert(await page.locator('[name="coverWorkMode"][value="practice"]').isChecked(),'Practice mode lost on reload');
    await page.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('questionList')?.closest('.block')));
    await page.locator('[data-cover-edit]').last().click();
    assert(await page.locator('#questionType').inputValue()==='WHY','Saved practice WHY type lost');
    await page.locator('#rawAnswer').fill('고객 리뷰 분류 과정을 기록했고, 이를 바탕으로 마케팅에 관심을 갖게 됐습니다.');
    await page.locator('#addQuestion').click();
    const practiceAfter=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    assert(practiceAfter.artifacts.coverLetterLab.questions.length===2,'Practice edit duplicated question');
    assert(practiceAfter.artifacts.coverLetterLab.questions.at(-1).rawAnswer.includes('기록했고'),'Practice edit not retained');
    assert(JSON.stringify(practiceAfter.assessments.experienceCompetency.experiences)===beforeCoverFallback.exp,'Practice overwrote STEP 3');
    assert(JSON.stringify(practiceAfter.artifacts.resumeLab)===beforeCoverFallback.resume,'Practice overwrote STEP 8');
    assert(JSON.stringify(practiceAfter.artifacts.jdAnalyzer)===beforeCoverFallback.jd,'Practice overwrote job posting');

    // 완전히 새 브라우저 저장공간에서 STEP 8 없이 쓰는 학생을 검증한다.
    // 기존 학생 저장값과 복구 스냅샷에 손대지 않는다.
    for(const variant of ['practice','application']){
      const isolated=await browser.newContext({viewport:{width,height:900},acceptDownloads:true});
      const learner=await isolated.newPage(),freshErrors=[];
      learner.on('pageerror',e=>freshErrors.push(e.message));
      try{
        await learner.goto(base+'?course=INJE2026',{waitUntil:'networkidle'});
        const blank=seed();
        blank.activeStep=8;
        blank.assessments.experienceCompetency.experiences=[];
        blank.artifacts.resumeLab={items:[]};
        blank.artifacts.careerAssets={assets:[]};
        blank.artifacts.jdAnalyzer=variant==='practice'
          ?{postings:[],selectedId:''}
          :{selectedId:'jd_direct',postings:[{id:'jd_direct',company:'실습기업',jobTitle:'브랜드 마케팅',requirements:[]}]};
        blank.artifacts.coverLetterLab={questions:[],practiceMode:variant==='practice'};
        await learner.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,blank]);
        await learner.reload({waitUntil:'networkidle'});
        await learner.locator('#question').waitFor({state:'attached'});
        assert(await learner.locator('#coverQuestionAdvanced').evaluate(el=>!el.open),'Advanced JD section must start collapsed');
        assert(await learner.locator('#coverEvidenceOptional').evaluate(el=>!el.open),'Experience import must start collapsed');
        assert(await learner.locator('#coverDraftOptional').evaluate(el=>!el.open),'AI draft must start collapsed');
        assert(await learner.locator('#coverAiReviewDisclosure').evaluate(el=>!el.open),'AI review must start collapsed');
        assert(await learner.locator('#resumeReuse').count()===0,'Empty STEP 8 import should not be shown');
        await learner.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('coverModeBlock')));
        await learner.locator('[name="coverWorkMode"][value="'+(variant==='practice'?'practice':'application')+'"]').check();
        await learner.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('question')?.closest('.block')));
        await learner.locator('#question').fill(variant==='practice'
          ?'브랜드 마케팅에 관심을 가진 이유는 무엇인가요?'
          :'프로젝트에서 본인이 수행한 업무를 설명하세요.');
        await learner.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('rawAnswer')?.closest('.block')));
        await learner.locator('#rawAnswer').fill('학과 행사 카드뉴스를 만들고 댓글의 질문과 오타를 확인했습니다.');
        await learner.locator('#finalAnswer').fill('학과 행사 카드뉴스 제작을 맡아 댓글 반응을 살펴보고 게시물을 수정했습니다.');
        await learner.locator('#factChecked').check();
        await learner.locator('#addQuestion').click();
        const rows=await learner.evaluate(k=>JSON.parse(localStorage.getItem(k)).artifacts.coverLetterLab.questions,key);
        assert(rows.length===1,'New isolated student must save exactly one question: '+JSON.stringify(rows));
        const item=rows[0];
        assert(item.finalAnswer.includes('카드뉴스 제작'),'Direct STEP 9 final answer missing');
        if(variant==='practice'){
          assert(item.practiceMode===true&&item.status==='draft'&&item.factChecked===true,'Practice must stay practice: '+JSON.stringify(item));
        }else{
          assert(item.practiceMode===false&&item.status==='final-ready','Direct application must be final-ready: '+JSON.stringify(item));
          assert(item.assetVerified===false&&item.requirementAligned===false,'No STEP8 assets or requirement proof may be fabricated');
        }
        await learner.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('questionList')?.closest('.block')));
        const popupPromise=learner.waitForEvent('popup');
        await learner.locator('[data-cover-pdf]').click();
        const preview=await popupPromise;
        await preview.waitForLoadState('domcontentloaded');
        if(variant==='practice'){
          assert((await preview.locator('h1').innerText()).includes('연습용'),'Practice PDF preview must be marked as practice');
          assert((await preview.locator('.docMeta').innerText()).includes('지원기업 미정'),'Practice PDF must not invent an employer');
        }else{
          assert(!(await preview.locator('h1').innerText()).includes('연습용'),'Actual application PDF must not have practice label');
        }
        await preview.close();
        await learner.reload({waitUntil:'networkidle'});
        await learner.evaluate(()=>window.JobfitStepAccordion?.openBlock?.(document.getElementById('questionList')?.closest('.block')));
        assert((await learner.locator('[data-cover-edit]').count())===1,'Isolated student data lost after reload');
        if(width<=480){
          const overflow=await learner.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
          assert(overflow<=2,'INJE STEP 9 mobile horizontal overflow '+overflow+'px');
        }
        assert(freshErrors.length===0,'Independent student browser error: '+freshErrors.join(' | '));
      }finally{await isolated.close();}
    }
    if(width<=480){
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
      assert(overflow<=2,'INJE STEP 9 mobile horizontal overflow '+overflow+'px');
    }
    assert(errors.length===0,'Browser error: '+errors.join(' | '));
    console.log('PASS INJE STEP 8-9 editable documents '+width+'px');
  }catch(e){failed=true;console.error('FAIL '+width+'px '+(e.stack||e));}
  finally{await context.close();}
}
await browser.close();
if(failed)process.exit(1);
