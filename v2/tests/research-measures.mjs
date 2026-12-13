import { chromium } from 'playwright';

const base=process.env.JOBFIT_TEST_URL||'http://127.0.0.1:8765/v2/';
const browser=await chromium.launch({headless:true,...(process.env.JOBFIT_CHROMIUM?{executablePath:process.env.JOBFIT_CHROMIUM}:{})});
const context=await browser.newContext({viewport:{width:1280,height:1000}});
const page=await context.newPage();
if(process.env.JOBFIT_FONT_DIR)await page.route('https://cdn.jsdelivr.net/gh/projectnoonnu/**',r=>r.fulfill({path:process.env.JOBFIT_FONT_DIR+'/'+r.request().url().split('/').pop(),contentType:'font/woff',headers:{'Access-Control-Allow-Origin':'*'}}));
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const assert=(value,message)=>{if(!value)throw new Error(message)};
const attrs=(locator,name)=>locator.evaluateAll((els,n)=>els.map(el=>el.getAttribute(n)),name);

const K_VERSION='K-CAAS-SF-KR-2020-v1';
const S_VERSION='SUDCO-CHO-KR-2019-9-v1';
const S_NUMBERS=[1,2,3,4,5,7,8,9,10];
const mockBundle={
  schemaVersion:'jobfit-research-measures-v1',
  kcaas:{version:K_VERSION,instrument:'test-k',itemCount:12,itemNumbers:Array.from({length:12},(_,i)=>i+1),items:Array.from({length:12},(_,i)=>`K${i+1}`),response:{min:1,max:5,minLabel:'전혀 그렇지 않다',maxLabel:'매우 그렇다'},source:{}},
  sudco:{version:S_VERSION,instrument:'test-s',itemCount:9,itemNumbers:S_NUMBERS,items:S_NUMBERS.map(n=>`S${n}`),response:{min:0,max:6,minLabel:'전혀 그렇지 않다',maxLabel:'매우 그렇다'},source:{}}
};

await page.route('**/functions/v1/research-measures',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,course:'INJE2026',measures:mockBundle})}));

try{
  // Explicitly opt into the protected measure bundle. STEP2 no longer uses the pre-experience SUDCO block;
  // STEP0 K-CAAS and STEP13 post measures remain independently testable.
  await page.goto(`${base}?course=INJE2026&measures=true`,{waitUntil:'networkidle'});
  await page.locator('#makeCodeBtn').click();
  await page.waitForFunction(()=>String(JSON.parse(localStorage.getItem('jobfit:v2:learner')).profile?.anonCode||'').startsWith('JF26-'));
  await page.waitForSelector('[data-measure="pre-kcaas"]');

  const preK=page.locator('[data-measure="pre-kcaas"]');
  assert(await preK.count()===12,'K-CAAS count must be 12');
  assert((await attrs(preK,'data-scale-version')).every(v=>v===K_VERSION),'K-CAAS version mismatch');
  assert((await attrs(preK,'min')).every(v=>v==='1')&&(await attrs(preK,'max')).every(v=>v==='5'),'K-CAAS range mismatch');

  await page.locator('#preWork24Date').fill('2026-09-07');
  for(let i=0;i<14;i++)await page.locator('[data-measure="pre-work24"]').nth(i).fill(String(40+i));
  for(let i=0;i<12;i++)await preK.nth(i).fill(String((i%5)+1));
  await page.locator('#preMeasureSave').click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('jobfit:v2:learner')).research?.measurements?.pre?.kcaas?.items?.length===12);
  const pre=await page.evaluate(()=>JSON.parse(localStorage.getItem('jobfit:v2:learner')).research.measurements.pre);
  assert(pre.kcaas.items.length===12&&pre.kcaas.wordingVersion===K_VERSION,'K-CAAS save mismatch');

  await page.locator('.stepBtn[data-step="2"]').click();
  await page.waitForSelector('.experienceCompetencyWeek4');
  assert(await page.locator('#preStrengthMeasureSave').count()===0,'STEP2 must not render the pre-experience 9-item strength measure');
  assert(await page.locator('[data-measure="pre-sudco"]').count()===0,'STEP2 must not render pre-SUDCO items');
  const step2Text=(await page.locator('#stepRoot').textContent())||'';
  assert(!step2Text.includes('경험 분석 전 강점행동 9문항'),'STEP2 legacy strength-measure copy remains');

  await page.locator('.stepBtn[data-step="11"]').click();
  await page.waitForSelector('#vpJob');
  await page.locator('#vpJob').fill('브랜드 마케팅');
  assert(await page.locator('#vpAdd').isVisible(),'Direct entry must be visible without opening an optional tab');
  await page.locator('#vpAdd').click();
  await page.locator('[data-vp-key="title"]').fill('가상 후기 분류');
  await page.locator('[data-vp-key="action"]').fill('가상 후기 60건을 분류했다');
  assert(await page.locator('#vpPractice').count()===0,'Practice checkbox must not be rendered');
  const experienceId=await page.evaluate(()=>JSON.parse(localStorage.getItem('jobfit:v2:learner')).artifacts.injeVisualPortfolio.experiences[0].id);
  const mk=(kind,id,title)=>({kind,experienceId:id,title,subtitle:'가상 학생',blocks:[{heading:'내 행동',text:'가상 후기 60건을 분류했다'}],insight:'연습용',evidence:'가상 자료',layout:kind==='solution'?'process':kind});
  await page.locator('#vpDraft').click();
  assert(await page.locator('#vpPreview .jfSlide').count()===3,'Direct draft slide count');
  await page.locator('#vpRaw').fill(JSON.stringify({slides:[mk('cover','','고객 분석'),mk('overview',experienceId,'경험 개요'),mk('solution',experienceId,'해결 과정')],checks:[]}));
  await page.locator('#vpApply').click();
  assert(await page.locator('#vpPreview .jfSlide').count()===3,'Portfolio slide count');
  assert(await page.locator('#vpFont option').count()===2,'Only two fonts should be offered');
  await page.locator('#vpFont').selectOption('이사만루체');
  await page.waitForFunction(()=>document.querySelector('#vpFontStatus')?.textContent.includes('실제 글꼴 적용 완료'));
  assert((await page.locator('#vpPreview .jfSlide').first().getAttribute('style')).includes('JOBFIT-Uploaded'),'Loaded font not applied');
  assert(await page.evaluate(()=>Array.from(document.fonts).filter(f=>f.family.includes('JOBFIT-Uploaded')&&f.status==='loaded').length>=2),'Actual Regular/Bold fonts not loaded');
  assert(await page.locator('#vpPreview [data-layout="cover"]').count()===1,'Cover layout missing');
  const photo=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=64;c.height=32;const g=c.getContext('2d');g.fillStyle='#3475a8';g.fillRect(0,0,64,32);return c.toDataURL('image/png').split(',')[1]});
  await page.locator('[data-vp-photo]').setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from(photo,'base64')});
  await page.waitForSelector('#vpPreview img');
  await page.locator('#vpConfirm').check();
  const htmlDownload=page.waitForEvent('download');
  await page.locator('#vpHtml').locator('xpath=ancestor::details').evaluate(e=>e.open=true);
  await page.locator('#vpHtml').click();
  assert((await htmlDownload).suggestedFilename().endsWith('.html'),'HTML download failed');
  const fixed=page.waitForEvent('download');
  await page.locator('#vpFixedPpt').click();
  assert((await fixed).suggestedFilename().includes('font-fixed'),'Font-fixed PPTX download failed');
  const download=page.waitForEvent('download');
  await page.locator('#vpNativePpt').click();
  assert((await download).suggestedFilename().endsWith('.pptx'),'PPTX download failed');
  await page.reload({waitUntil:'networkidle'});
  assert(await page.locator('#vpPreview .jfSlide').count()===3,'Portfolio not saved');
  assert(!(await page.locator('#vpConfirm').isChecked()),'Reattached photo must be reviewed after reload');
  assert(await page.locator('#vpFont').inputValue()==='이사만루체','Font not saved');

  await page.locator('#injePostTab').click();
  await page.waitForSelector('#injeKcaasSave');
  const postK=page.locator('[data-measure="post-kcaas"]');
  assert(await postK.count()===12,'POST K-CAAS count must be 12');
  assert(await page.locator('[data-measure="post-sudco"]').count()===0,'INJE POST must omit SUDCO');
  for(let i=0;i<12;i++)await postK.nth(i).fill('4');
  await page.locator('#injeKcaasSave').click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('jobfit:v2:learner')).research?.measurements?.post?.kcaas?.items?.length===12);
  const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('jobfit:v2:learner')).research.measurements);
  assert(JSON.stringify(pre)===JSON.stringify(after.pre),'PRE was changed by POST');

  assert(await page.locator('#injeKcaasGoPre').count()===0,'Valid PRE must not show recovery button');
  let sentClassroom;
  await page.route('**/functions/v1/classroom-kcaas-submit',async route=>{
    const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
    if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers});
    sentClassroom=route.request().postDataJSON();
    return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true})});
  });
  await page.locator('#injeClassAccess').fill('ABCDEF123456');
  await page.locator('#injeClassSend').click();
  await page.waitForFunction(()=>document.querySelector('#injeKcaasStatus')?.textContent.includes('교수님께 검사결과 제출 완료'));
  assert(sentClassroom?.record?.post_measurements?.kcaas?.items?.length===12,'Classroom POST submission missing');
  assert(sentClassroom?.record?.pre_measurements?.kcaas?.items?.length===12,'Classroom PRE submission missing');
  assert(Object.keys(sentClassroom.record).sort().join(',')==='context,participant_code,post_measurements,pre_measurements,schema_version','Classroom submission leaks data');
  assert(/^[a-f0-9]{64}$/.test(sentClassroom.device_token),'Classroom device token missing');
  await page.unroute('**/functions/v1/classroom-kcaas-submit');
  const classroomDownload=page.waitForEvent('download');
  await page.locator('#injeKcaasClassroom').click();
  assert((await classroomDownload).suggestedFilename().startsWith('jobfit-kcaas-'),'Classroom result export failed');
  await page.evaluate(()=>{const k='jobfit:v2:learner',s=JSON.parse(localStorage.getItem(k));delete s.research.measurements.pre;localStorage.setItem(k,JSON.stringify(s))});
  await page.reload({waitUntil:'networkidle'});await page.locator('#injePostTab').click();
  assert(await page.locator('#injeKcaasGoPre').isVisible(),'Missing PRE must show recovery button');
  await page.locator('#injeKcaasGoPre').click();
  await page.waitForSelector('[data-measure="pre-kcaas"]');
  assert(await page.evaluate(()=>!JSON.parse(localStorage.getItem('jobfit:v2:learner')).research.measurements.pre?.kcaas),'Recovery navigation must not create PRE');
  await page.reload({waitUntil:'networkidle'});
  assert(await page.locator('[data-measure="pre-kcaas"]').count()===12,'authorization should persist through reload in one tab session');

  const instructorUrl=new URL(base.endsWith('/v2/')?'../instructor/':'./instructor/',base).href;
  await page.goto(instructorUrl,{waitUntil:'networkidle'});
  const item=n=>({captured_at:'2026-09-01',kcaas:{wording_version:K_VERSION,items:Array(12).fill(n)}});
  const classroom=(code,pre,post)=>({schema_version:'jobfit-kcaas-classroom-v1',participant_code:code,context:{cohort_id:'INJE2026'},pre_measurements:pre,post_measurements:post,rawVoice:'MUST NOT DISPLAY'});
  await page.locator('#classroomKcaasInput').setInputFiles([classroom('JF26-PAIRED',item(3),item(4)),classroom('JF26-MISSING',null,item(4))].map(r=>({name:r.participant_code+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(r))})));
  await page.waitForFunction(()=>document.querySelectorAll('#classroomRows tr').length===2);
  assert(await page.locator('#count').textContent()==='0','Classroom data must stay separate from research data');
  await page.locator('.classroomCode').filter({hasText:'JF26-PAIRED'}).click();
  assert(await page.locator('#pairedKcaasTable tbody tr').count()===5,'Five paired domains must render');
  assert((await page.locator('#pairedKcaasTable tbody tr').last().textContent()).includes('3.004.001.00'),'Incorrect paired change');
  await page.locator('#closeDetail').click();
  await page.locator('.classroomCode').filter({hasText:'JF26-MISSING'}).click();
  assert((await page.locator('#pairedKcaasTable tbody tr').last().textContent()).includes('—4.00—'),'Missing PRE must not compute change');
  assert(!(await page.locator('#detail').textContent()).includes('MUST NOT DISPLAY'),'Private narrative leaked');
  await page.locator('#closeDetail').click();
  const classroomXlsx=page.waitForEvent('download');
  await page.locator('#classroomExcel').click();
  assert((await classroomXlsx).suggestedFilename().endsWith('.xlsx'),'Classroom Excel failed');
  console.log('PASS classroom paired scores, missing PRE, separate data and Excel download');
  if(errors.length)throw new Error(errors.join('\n'));
  console.log('PASS restricted measure pipeline with STEP2 pre-SUDCO removed');
}finally{
  await browser.close();
}
