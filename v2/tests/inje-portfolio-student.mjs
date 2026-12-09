import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
const base=(process.env.JOBFIT_TEST_URL||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
const key='jobfit:v2:learner';
const exp={id:'qa1',title:'가상 고객 후기 분석',action:'후기 60건을 가격과 소재로 분류',result:'분류표 완성',evidence:'가상 분류표',factChecked:true};
const fixture={version:2.2,mode:'full',activeStep:11,profile:{anonCode:'JF26-QA2345',courseCode:'INJE2026',major:'경영학'},research:{consent:false,measurements:{pre:{},post:{}}},assessments:{experienceCompetency:{experiences:[exp,{id:'qa2',title:'미검증 경험',action:'미확인',factChecked:false}]}},artifacts:{jobExplorer:{candidates:[{id:'j1',title:'브랜드 마케팅',industries:['유통']}],targetCombos:[{id:'t1',jobId:'j1',industry:'유통',priority:1}]},jobDeepDive:{targetAnalyses:{t1:{jobTable:{tasks:'고객 반응 분석',competencies:'데이터 정리'}}}}}};
for(const [engine,label,device] of [[chromium,'PC',{}],[chromium,'Android',devices['Pixel 7']],[webkit,'iPhone Safari',devices['iPhone 13']]]){
 const browser=await engine.launch({headless:true});
 try{
  const context=await browser.newContext({...device,locale:'ko-KR',acceptDownloads:true});
  await context.route(/https:\/\/[^/]*supabase\.co\//,r=>r.abort());
  await context.addInitScript(()=>{window.print=()=>{window.__jobfitPrintInvoked=true}});
  const page=await context.newPage();
  await page.goto(base+'?course=INJE2026&measures=false',{waitUntil:'domcontentloaded',timeout:60000});
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,fixture]);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForSelector('#vpJob',{timeout:45000});
  const before=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).assessments.experienceCompetency.experiences,key);
  assert.equal(await page.locator('#vpJob').inputValue(),'브랜드 마케팅');
  assert.match(await page.locator('#vpReq').inputValue(),/고객 반응 분석/);
  assert.equal(await page.locator('[data-vp-candidate]').count(),1);
  await page.locator('[data-vp-candidate="0"]').check();
  await page.locator('#vpPractice').check();
  await page.locator('#vpDraft').click();
  assert.equal(await page.locator('#vpPreview .jfSlide').count(),3);
  await page.locator('#vpRaw').fill('기존 AI 답변 보존 확인');
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(Error('QA'))}}));
  await page.locator('#vpPlanCopy').click();
  await page.waitForSelector('#vpCopyText');
  assert.match(await page.locator('#vpCopyText').inputValue(),/후기 60건/);
  assert.equal(await page.locator('#vpRaw').inputValue(),'기존 AI 답변 보존 확인');
  for(const font of ['이사만루체','Gmarket Sans']){
   await page.locator('#vpFont').selectOption(font);
   await page.waitForFunction(()=>document.querySelector('#vpFontStatus')?.textContent.includes('실제 글꼴 적용 완료'),{},{timeout:60000});
   assert(await page.evaluate(()=>Array.from(document.fonts).filter(f=>f.family.includes('JOBFIT-Uploaded')&&f.status==='loaded').length>=2));
  }
  await page.locator('#vpConfirm').check();
  const pending=page.waitForEvent('popup',{timeout:30000});
  await page.locator('#vpPdf').click();
  const popup=await pending;
  await popup.waitForSelector('#jfPrintAgain',{timeout:30000});
  await popup.evaluate(()=>document.fonts.ready.then(()=>true));
  await popup.waitForFunction(()=>Array.from(document.fonts).filter(f=>f.family.includes('JOBFIT-Uploaded')&&f.status==='loaded').length>=2);
  assert.equal(await popup.locator('.jfSlide').count(),3);
  if(label==='PC'){
   const pdf=await popup.pdf({preferCSSPageSize:true,printBackground:true});
   assert.equal(pdf.subarray(0,4).toString(),'%PDF');
   assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,3,'actual PDF page count');
   console.log('PASS actual PDF generated: 3 pages, '+pdf.length+' bytes');
  }
  await popup.close();
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForSelector('#vpPreview .jfSlide');
  assert.equal(await page.locator('#vpPreview .jfSlide').count(),3);
  assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).assessments.experienceCompetency.experiences,key),before);
  console.log('PASS '+label+' STEP 11: legacy import, evidence selection, clipboard fallback, both fonts, PDF preview, reload, source preservation');
 }finally{await browser.close()}
}
