import {brandChoices,splitResearchRecords,researchOutcomeHTML} from './research-review.js?v=queue20261020';
import {researchPack,showResearchPack,clearResearchExport} from './research-export.js?v=queueexport01';
import {createResearchDetails} from './research-details.js?v=queueinspect01';
import {matchingPhotographs,calibreComparisonPhotographs,potentialPhotographs,mergeReferenceRules} from './photographs.js?v=calibre01';
import {renderPhotoGallery} from './photo-gallery.js?v=calibre01';
import {setupPhotoSearch} from './photo-search.js?v=search01';
import {performanceStats,resetCorrections,defaultWorkday,workdayBlocks} from './performance.js?v=finishclock01';
import {rolexLecGuidance} from './rolex-lec.js?v=lec-research01';
import {technologyReminder} from './movement-reminders.js?v=calibre-tech06';
import {claspMatches,serialHints,needsResearch,replicaSignals} from './qol.js?v=photos01';
import * as cloud from './cloud.js?v=replica01';
import {setupReplicaGallery,replicaWarningHTML} from './replica-gallery.js?v=replica01';
import {normalize,londonDay,matchingRule,safetyRule,movementResult,finalNote,pace} from './core.js?v=noteorder02';
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
const link=(url,label)=>safeUrl(url)?'<a target="_blank" rel="noopener" href="'+esc(safeUrl(url))+'">'+esc(label)+'</a>':esc(label);
let localRules=[],photographs=[],intelligence={rules:[],safety:[],serial:{}},samples={},identity=null,rule=null,user=null,member=null,lookupVersion=0;
let inspectionId=crypto.randomUUID(),pending=null,saved=false,noteDirty=false,logs=[],counterfeits=[],researchRequests=[],researchReviews=[],entryAction=null,entryId=null,lastDay=londonDay(),daily=null,serialTimer=null,pendingResearch=null;
let movementTypeManual=false;
const automaticTechnologyOptions={
 automatic:'Mechanical — Automatic',manual:'Mechanical — Manual wind',quartz:'Quartz',
 'Spring Drive':'Spring Drive','automatic Spring Drive':'Spring Drive — Automatic',
 'manual Spring Drive':'Spring Drive — Manual wind','Kinetic / Autoquartz':'Kinetic / Autoquartz',
 'Solar quartz':'Quartz — Solar'
};
const inputIds=['brand','reference','serial','movementType','calibre','clasp','overall','comments','issue','battery'];
const conditionNames=['Clean','Dirty','Rusted','Damaged','Modified','Aged','External only'];
setupPhotoSearch({getPhotographs:()=>photographs,getContext:()=>({brand:$('brand').value.trim(),reference:$('reference').value.trim(),externalOnly:selectedConditions().includes('External only')||!!safetyRule(intelligence.safety,$('brand').value,$('reference').value,rule?.family||rule?.model||'')})});
const componentNames=['Clasp','Bracelet / strap','Case','Crown','Pushers','Crystal','Dial','Hands','Movement'];
const replicaGallery=setupReplicaGallery({getUser:()=>user,getMember:()=>member,requireTeam,refresh:async()=>{await refreshTab('counterfeit');if(identity)await lookup();}});
function status(text,error=false){$('status').textContent=text;$('status').className=error?'error':'';}
function authStatus(text,error=false){$('authStatus').textContent=text;$('authStatus').className=error?'error':'';}
function requireTeam(){if(!user||!member){$('accountDialog').showModal();throw new Error('Sign in with an approved team account to save shared records.');}}
async function action(button,fn){const was=button.disabled;button.disabled=true;try{await fn();}catch(e){status(e.message,true);}finally{button.disabled=was||saved&&button.id==='complete';}}
function bind(id,fn){$(id).addEventListener('click',()=>action($(id),fn));}
const carePages={
 CARTIER:{name:'Cartier Care',url:'https://cartiercare.cartier.com/en-gb/register/manual'},
 PANERAI:{name:'PAM.Guard',url:'https://services.panerai.com/en/register/manual'},
 IWC:{name:'My IWC',url:'https://myiwc.iwc.com/en/register/manual'},
 JAEGERLECOULTRE:{name:'Jaeger-LeCoultre Care',url:'https://services.jaeger-lecoultre.com/en/register/manual'},
 BREITLING:{name:'Breitling digital passport',url:'https://www.breitling.com/gb-en/service/digital-passport/'},
 VACHERONCONSTANTIN:{name:'Vacheron Constantin warranty & digital passport',url:'https://www.vacheron-constantin.com/gb/en/services/warranty-digital-passport.html'}
};
function updateBrandCare(){
 const care=carePages[normalize($('brand').value)];$('brandCare').hidden=!care;
 if(!care)return;
 $('brandCareTitle').textContent=care.name;$('brandCareLink').href=care.url;
 $('copySerialCare').disabled=!$('serial').value.trim();
 $('brandCareStatus').textContent=$('serial').value.trim()?'Copy and paste the serial into the care page.':'Enter a serial to copy it into the care page.';
}
$('serial').addEventListener('input',updateBrandCare);
function copyImmediately(text){
 const active=document.activeElement,field=document.createElement('textarea');field.value=text;field.readOnly=true;field.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';document.body.appendChild(field);field.focus();field.select();field.setSelectionRange(0,text.length);
 let copied=false;try{copied=document.execCommand('copy');}catch{}field.remove();active?.focus({preventScroll:true});return copied;
}
$('copySerialCare').addEventListener('click',async()=>{
 const care=carePages[normalize($('brand').value)],serial=$('serial').value.trim();if(!care||!serial)return;
 // Finish copying while BenchAuth still owns focus, before opening another tab.
 let copied=copyImmediately(serial);
 if(!copied){try{await navigator.clipboard.writeText(serial);copied=true;}catch{}}
 if(!copied){$('serial').focus();$('serial').select();$('brandCareStatus').textContent='Serial not copied. Press Ctrl+C, then use Open care page.';return;}
 $('brandCareStatus').textContent='Serial copied — paste into '+care.name+' with Ctrl+V. If no tab opens, use Open care page.';
 window.open(care.url,'_blank','noopener,noreferrer');
});
function syncClaspField(){
 const rolex=normalize($('brand').value)==='ROLEX';
 $('rolexClasp').hidden=!rolex;
 (rolex?$('rolexClasp'):$('claspHome')).appendChild($('claspField'));
 $('claspLabel').textContent=rolex?'Rolex clasp code':'Clasp / bracelet reference';
 $('clasp').placeholder=rolex?'Enter the code stamped inside the clasp':'Optional';
 $('claspHelp').textContent=rolex?'Record the clasp code before finishing or moving to the next watch.':'';
}
async function confirmMissingClasp(action='continue'){
 if(normalize($('brand').value)!=='ROLEX'||$('clasp').value.trim())return true;
 const dialog=$('claspReminder');
 const copying=action==='copy';
 $('claspReminderText').textContent=copying?'This is a Rolex inspection and the clasp-code field is blank. Add the clasp code before copying the authentication note if it is available on the watch.':'This is a Rolex inspection and the clasp-code field is blank. Add the clasp code before '+(action==='save'?'saving and starting the next watch':'moving to the next watch')+' if it is available on the watch.';
 $('claspContinue').textContent=copying?'Copy anyway':action==='save'?'Save anyway':'Continue anyway';
 return new Promise(resolve=>{
  const finish=proceed=>{dialog.oncancel=null;$('claspEnter').onclick=null;$('claspContinue').onclick=null;dialog.close();if(!proceed){$('clasp').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});$('clasp').focus({preventScroll:true});}resolve(proceed);};
  $('claspEnter').onclick=()=>finish(false);
  $('claspContinue').onclick=()=>finish(true);
  dialog.oncancel=e=>{e.preventDefault();finish(false);};
  dialog.showModal();$('claspEnter').focus();
 });
}
function syncBrandButtons(){updateBrandCare();syncClaspField();renderReplicaFlags();document.querySelectorAll('[data-brand-choice]').forEach(b=>b.setAttribute('aria-pressed',String(normalize(b.dataset.brandChoice)===normalize($('brand').value))));}
function identityKey(){return {brand:normalize($('brand').value),reference:normalize($('reference').value)};}
function selectedConditions(){return [...document.querySelectorAll('#conditions input:checked')].map(x=>x.value);}
function collect(){
 const details={movementType:$('movementType').value,calibre:$('calibre').value.trim(),clasp:$('clasp').value.trim(),overall:$('overall').value.trim(),comments:$('comments').value.trim(),issue:$('issue').value.trim(),conditions:selectedConditions(),battery:$('batteryField').hidden?'':$('battery').value,components:Object.fromEntries(componentNames.map((x,i)=>[x,$('component'+i).value]))};
 details.externalOnly=details.conditions.includes('External only');
 return {id:inspectionId,author:user?.id,workflow:'authentication',...identityKey(),serial:$('serial').value.trim(),details,outcome:'recorded',contribution:1};
}
function generate(force=false){if(noteDirty&&!force)return;$('note').value=finalNote(collect());noteDirty=false;}
function autosave(){if(saved)return;try{localStorage.setItem('benchauth.draft',JSON.stringify({inspectionId,values:Object.fromEntries(inputIds.map(x=>[x,$(x).value])),conditions:selectedConditions(),components:componentNames.map((_,i)=>$('component'+i).value),note:$('note').value,noteDirty,pending,pendingResearch,movementTypeManual}));}catch{status('Draft recovery is unavailable in this browser. Save the inspection before closing.',true);}}
function lockBench(lock){document.querySelectorAll('#bench input,#bench select,#bench textarea,#lookup,#regenerate,#suggestCalibre,.sample,[data-brand-choice]').forEach(el=>el.disabled=lock);$('saveTeamNote').disabled=lock;$('queueReference').disabled=lock;$('quickReplica').disabled=$('registerCounterfeit').disabled=lock;}
async function reset(){
 if(!saved&&!(await confirmMissingClasp()))return false;
 if(!saved&&(pending||$('comments').value||$('calibre').value||selectedConditions().length||noteDirty)&&!confirm('Start the next watch and discard this unsaved draft?'))return false;
 movementTypeManual=false;
 inputIds.forEach(id=>$(id).value='');
 document.querySelectorAll('#conditions input').forEach(x=>x.checked=false);componentNames.forEach((_,i)=>$('component'+i).value='');
 identity=null;rule=null;lookupVersion++;inspectionId=crypto.randomUUID();pending=null;pendingResearch=null;saved=false;noteDirty=false;$('note').value='';$('teamNote').value='';$('watchInfo').hidden=true;$('calibreChoices').hidden=true;setIntelligenceExpanded(false);$('movementCheck').hidden=true;$('technologyReminder').hidden=true;$('batteryField').hidden=true;$('saveState').textContent='Not saved';$('complete').disabled=false;$('complete').textContent='Save & start next watch ↑';lockBench(false);localStorage.removeItem('benchauth.draft');status('Ready for the next watch.');syncBrandButtons();$('brand').focus();return true;
}
function enforceSafety(){
 const s=safetyRule(intelligence.safety,$('brand').value,$('reference').value,rule?.family||rule?.model||'');
 const external=document.querySelector('#conditions input[value="External only"]');
 if(s){external.checked=true;document.querySelectorAll('#conditions input').forEach(x=>{if(x!==external){x.checked=false;x.disabled=true;}});$('calibre').value='';$('battery').value='';}
 else if(!pending&&!saved)document.querySelectorAll('#conditions input').forEach(x=>x.disabled=false);
 const only=s||external.checked;
 $('calibre').disabled=!!only||!!pending||saved;
 if(only){document.querySelectorAll('#conditions input').forEach(x=>{if(x!==external){x.checked=false;x.disabled=true;}});$('calibre').value='';}
 $('movementType').disabled=!!pending||saved;
 $('batteryField').hidden=!!only||!(/quartz|kinetic|electronic|electro-mechanical/i.test($('movementType').value));
 if($('batteryField').hidden)$('battery').value='';
 return s;
}
function renderReplicaFlags(){
 const r=replicaSignals(intelligence.serial,$('brand').value,$('serial').value,$('clasp').value,$('reference').value);$('replicaFlags').hidden=!r?.risk;
 if(!r?.risk)return;
 const both=(r.serial.length||r.fragment.length||r.known)&&r.clasp.length;
 const title=r.combined.length?'Critical: serial and clasp match the same indexed replica combination':both?'Critical: replica-guide serial and clasp both flagged':r.clasp.length?'Serious risk: known replica clasp code':'Serious risk: known replica serial / case identifier';
 const rows=[...new Set([...r.serial,...r.clasp].map(x=>x.factory+' · '+x.model+' · Ref. '+x.ref))];
 $('replicaFlags').innerHTML='<strong>'+esc(title)+'</strong>'+(r.fragment.length?'<p>Indexed serial fragment: '+esc(r.fragment.join(', '))+'</p>':'')+(r.known?'<p>Serial is in the imported known-fake serial list.</p>':'')+rows.slice(0,6).map(x=>'<p>'+esc(x)+'</p>').join('')+(rows.length>6?'<p>'+esc(rows.length-6)+' more indexed combinations.</p>':'')+'<p>Imported third-party replica guide. Corroborate movement, engraving and construction; an identifier match alone is not proof.</p>';
}
function serialGuidance(){
 renderReplicaFlags();
 const b=normalize($('brand').value),serial=normalize($('serial').value),data=intelligence.serial;
 const lines=[];
 if(!serial)lines.push('Enter a serial only when useful. No date is inferred from an empty field.');
 else {
  if(data.KNOWN_FAKE_SERIAL_INTELLIGENCE?.[serial])lines.push('ALERT: this serial appears in the imported known-fake serial intelligence. Recheck the identifier and corroborating physical evidence; a reused serial alone is not a verdict.');
  if(b==='ROLEX'){
   const replicaMatches=(data.REP_DATABASE||[]).filter(x=>(x.patterns||[]).some(p=>new RegExp('^'+p.split('*').map(part=>part.replace(/[.*+?^\$()|[\]{}]/g,'\\$&')).join('[A-Z0-9]')+'$').test(serial))||claspMatches($('clasp').value,[x]).length>0);
   if(replicaMatches.length)lines.push('ALERT: identifier matches an imported replica serial pattern or clasp indicator. Corroborate against the watch in hand.');
   if(/^[A-Z0-9]{8}$/.test(serial))lines.push('An eight-character serial can be from the random-serial era. Do not assign a production year from it.');
   else if(/^[A-Z]\d{6}$/.test(serial)&&data.ROLEX_PREFIX_YEARS?.[serial[0]])lines.push('Historical prefix guidance: '+data.ROLEX_PREFIX_YEARS[serial[0]]+'. Approximate production guidance only; confirm the reference period.');
   else if(!/^\d{4,7}$/.test(serial))lines.push('No supported production date is inferred from this serial.');
  } else if(!['TUDOR','OMEGA'].includes(b))lines.push('No automatic production-date estimate is assigned here. Use the sourced reference production period where available.');
 }
 lines.push(...serialHints(data,b,serial,$('clasp').value,$('omegaSeries').value,rule));$('omegaSeriesField').hidden=b!=='OMEGA';
 $('serialGuidance').innerHTML=lines.map(x=>'<p>'+esc(x)+'</p>').join('');
 return lines.filter(x=>x.startsWith('ALERT:'));
}
function updateWatchInformationButton(){
 const button=$('lookup'),brand=$('brand').value,reference=$('reference').value;
 const expanded=button.getAttribute('aria-expanded')==='true';
 let availability='',label='';
 if(localRules.length&&normalize(brand)&&normalize(reference)){
  const mapped=matchingRule(intelligence.rules,brand,reference);
  const safety=safetyRule(intelligence.safety,brand,reference,mapped?.family||mapped?.model||'');
  const options={externalOnly:!!safety||selectedConditions().includes('External only')};
  if(mapped||safety||rolexLecGuidance(brand,reference)?.reviewedAt||samples[normalize(brand)+'|'+normalize(reference)]||matchingPhotographs(photographs,brand,reference,options).length){
   availability='available';label='Info available';
  }else if(potentialPhotographs(photographs,brand,reference,options).length){
   availability='potential';label='Possible photos';
  }else{
   availability='unavailable';label='No reference info';
  }
 }
 button.dataset.availability=availability;
 button.textContent=(expanded?'Hide watch information':'Watch information')+(label?' · '+label:'');
}
function setIntelligenceExpanded(expanded){
 $('intelligenceContent').hidden=!expanded;
 $('lookup').setAttribute('aria-expanded',String(expanded));
 updateWatchInformationButton();
}
function renderCurrentPhotographs(s=safetyRule(intelligence.safety,$('brand').value,$('reference').value,rule?.family||rule?.model||'')){
 const externalOnly=!!s||selectedConditions().includes('External only');
 const brand=$('brand').value,reference=$('reference').value;
 const photos=matchingPhotographs(photographs,brand,reference,{externalOnly});
 $('images').hidden=false;
 const comparisons=calibreComparisonPhotographs(photographs,brand,reference,rule,{externalOnly});
 renderPhotoGallery($('visuals'),photos.concat(comparisons),{externalOnly});
 const potential=photos.length?[]:potentialPhotographs(photographs,brand,reference,{externalOnly});
 $('potentialPhotos').hidden=!potential.length;
 $('potentialPhotoSummary').textContent='Showing '+Math.min(8,potential.length)+' of '+potential.length+' possible photographs. Confirm the full reference and variant before comparing. Use Search images to explore more.';
 renderPhotoGallery($('potentialVisuals'),potential.slice(0,8),{externalOnly,searchResults:true});
}
function renderInfo(){
 const lec=rolexLecGuidance($('brand').value,$('reference').value);
 const s=enforceSafety(),sample=samples[normalize($('brand').value)+'|'+normalize($('reference').value)];
 if($('watchInfo').hidden)setIntelligenceExpanded(true);$('watchInfo').hidden=false;$('model').textContent=rule?.family||rule?.model||sample?.model||'Reference not mapped';
 $('mapping').textContent=rule?(rule.collectionOnly||rule.manualReview?'FAMILY / MANUAL REVIEW':'REFERENCE GUIDANCE'):lec?.reviewedAt?'LEC GUIDANCE ONLY':'NO RESEARCHED MAPPING';
 $('sourceBadge').textContent=rule?.benchStatus==='verified'?'VERIFIED DATA':rule?'IMPORTED RESEARCH':lec?.reviewedAt?'LEC RESEARCH':'RESEARCH AVAILABLE ON REQUEST';
 $('safety').className='notice'+(s?' stop':'');
 $('safety').innerHTML=s?'<strong>'+esc(s.action)+'</strong>'+esc(s.reason):'<strong>No special opening restriction found in the loaded rules</strong>This is not clearance to open. Confirm the watch construction and apply your normal bench procedure.';
 const facts=rule?[['Movement',rule.calibreDisplay||(rule.calibre||[]).join(' / ')],['Case / size',rule.caseDetails||rule.size],['Technology',rule.technology||rule.feature],['Production period',rule.production||rule.periodNote],['Power reserve',rule.reserve],['Functions',rule.functions]].filter(x=>x[1]):[];
 if(lec)facts.push(['LEC',lec.value]);
 $('facts').innerHTML=facts.map(([k,v])=>'<div class="fact"><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('');
 $('mappingNotes').textContent=rule?[rule.lookupScope,rule.notes].filter(Boolean).join(' · '):lec?.reviewedAt?'LEC expectation researched. Other reference details remain unmapped.':'No reference-specific intelligence is loaded. No extra inspection fields are required.';
 $('provenance').innerHTML=rule?'<p>'+esc(rule.source||'Imported WatchAuthPro mapping')+'</p><p>'+link(rule.sourceUrl,'Open original source')+'</p><p class="muted">'+esc(rule.confidence||'Original confidence not specified')+' · '+esc(rule.benchStatus==='verified'?'Reviewed in shared reference database':'Imported from existing WatchAuthPro research; not newly verified')+'</p>':lec?.reviewedAt?'LEC reference research sources below.':'No source attached to an exact reference record.';
 if(rule?.technicalDetail){$('provenance').innerHTML+=Object.entries(rule.technicalDetail).filter(([k,v])=>typeof v==='string').map(([k,v])=>'<p><strong>'+esc(k)+':</strong> '+esc(v)+'</p>').join('');$('provenance').innerHTML+=(rule.sources||[]).map(x=>'<p>'+link(x.url,x.title)+'</p>').join('');}
 if(lec)$('provenance').innerHTML+='<details><summary>LEC research</summary><p>'+esc(lec.basis)+'</p><p class="muted">Expectation for the original crystal. Confirm service history and the fitted crystal. A crown alone does not establish authenticity.</p>'+lec.sources.map(source=>'<p>'+link(source.url,source.title)+'</p>').join('')+(lec.reviewedAt?'<small>Reviewed '+esc(lec.reviewedAt)+'</small>':'')+'</details>';
 $('calibreOptions').innerHTML=(rule?.calibre||[]).map(x=>'<option value="'+esc(x)+'"></option>').join('');
 renderCurrentPhotographs(s);
 updateWatchInformationButton();
 const warnings=serialGuidance();$('alerts').innerHTML=warnings.map(x=>'<div class="notice stop">'+esc(x)+'</div>').join('');
 compare();generate();
}
function compare(){
 const technology=$('movementType');
 const brand=$('brand').value,calibre=$('calibre').value;
 const options={rules:intelligence.rules,externalOnly:selectedConditions().includes('External only')};
 let reminder=technologyReminder(brand,calibre,technology.value,options);
 if(!movementTypeManual&&!pending&&!saved){
  const value=automaticTechnologyOptions[reminder?.expected]||'';
  if(technology.value!==value){
   technology.value=value;
   enforceSafety();
   reminder=technologyReminder(brand,calibre,value,options);
  }
 }
 $('technologyReminder').hidden=!reminder;
 if(reminder){
  const callout=$('technologyReminder');
  const autoSelected=!movementTypeManual&&!!automaticTechnologyOptions[reminder.expected]&&!!technology.value;
  callout.dataset.level=reminder.level;
  callout.querySelector('strong').textContent=reminder.level==='caution'?'Check movement technology':
   autoSelected?'Confirm auto-selected movement technology':reminder.expected?'Movement technology guidance':'Movement technology needs confirmation';
  callout.querySelector('span').textContent=reminder.text+(autoSelected?' Check the dropdown and change it if needed.':'');
 }
 const result=movementResult(rule,calibre);
 $('movementCheck').hidden=!result;
 if(result){$('movementCheck').className='notice '+result.level;$('movementCheck').textContent=result.text;}
}
async function lookup(){
 const b=$('brand').value.trim(),r=$('reference').value.trim();if(!b||!r)throw new Error('Enter a brand and case reference or model.');
 identity=identityKey();const version=++lookupVersion;rule=matchingRule(intelligence.rules,b,r);renderInfo();$('teamNotes').textContent=user&&member?'Loading team knowledge…':'Sign in to view and add shared team knowledge.';
 if(user&&member){
  const query=new URLSearchParams({brand:'eq.'+identity.brand,reference:'eq.'+identity.reference,order:'created_at.desc'});
  const [notes,concerns]=await Promise.allSettled([cloud.select('bench_notes',query.toString()),cloud.select('counterfeit_register',new URLSearchParams({brand:'eq.'+identity.brand,or:'(reference.eq.'+identity.reference+($('serial').value?',serial.eq.'+normalize($('serial').value):'')+')',order:'created_at.desc'}).toString())]);
  if(version!==lookupVersion)return;
  $('teamNotes').innerHTML=notes.status==='fulfilled'?(notes.value.length?notes.value.map(x=>'<div class="row"><span class="pill">TEAM NOTE · UNVERIFIED</span><p>'+esc(x.note)+'</p><small>'+esc(new Date(x.created_at).toLocaleString('en-GB'))+'</small></div>').join(''):'<p class="muted">No shared observations recorded for this reference yet.</p>'):'<p class="notice">Team notes could not be loaded. '+esc(notes.reason.message)+'</p>';
  if(concerns.status==='fulfilled')$('alerts').innerHTML+=replicaWarningHTML(concerns.value);
  else status('Reference shown, but counterfeit register could not be checked: '+concerns.reason.message,true);
 }
 autosave();
}
async function connect(){
 user=null;member=null;if(cloud.getSession()){
  user=await cloud.user();const membership=await cloud.select('team_members');member=membership[0]||null;
 }
 $('accountButton').textContent=user?'Account':'Team sign in';$('accountState').textContent=user?(member?'Signed in as '+user.email:'Account signed in, but team access has not been granted.'):'Sign in to share knowledge and save inspections.';
 $('authFields').hidden=!!user;$('signedInFields').hidden=!user;$('adminFields').hidden=member?.role!=='admin';$('reviewReference').hidden=member?.role!=='admin';
 if(member){await loadSharedRules();await updatePerformance();if(identity)await lookup();}
 else{researchReviews=[];researchRequests=[];$('researchRows').replaceChildren();$('researchSummary').textContent='';clearResearchExport();researchDetails.clear();replicaGallery.clear();counterfeits=[];$('counterfeitRows').replaceChildren();intelligence.rules=localRules.slice();renderReferences();renderBrandChoices();if(identity){rule=matchingRule(intelligence.rules,$('brand').value,$('reference').value);renderInfo();}daily=null;renderDailyCard();}
}
async function loadSharedRules(){
 const account=user?.id;
 let rows=[];for(let offset=0;;offset+=500){const batch=await cloud.select('reference_facts','select=data,status,source,verified_at&order=id&limit=500&offset='+offset);rows.push(...batch);if(batch.length<500)break;}
 if(!member||user?.id!==account)return;const parts=splitResearchRecords(rows);researchReviews=parts.reviews;intelligence.rules=mergeReferenceRules(localRules,parts.rules);renderReferences();renderBrandChoices();if(identity){rule=matchingRule(intelligence.rules,$('brand').value,$('reference').value);renderInfo();}
}
function renderDailyCard(){
 const plan=getWorkday(),stats=daily?performanceStats(daily.completed,daily.target,new Date(),plan):null;
 $('workdayButton').textContent=plan.start+'–'+plan.end+' · Set workday & breaks';
 $('targetButton').textContent=String(daily?.target||50);
 $('progressTitle').textContent=daily?daily.completed+' / '+daily.target:'— / 50';
 $('completedCount').textContent=daily?String(daily.completed):'—';
 $('progress').value=daily?Math.max(0,Math.min(100,Math.round(daily.completed/daily.target*100))):0;
 $('againstTarget').textContent=stats?.against||'—';$('againstTarget').classList.toggle('behind',!!stats&&stats.difference<0);
 $('pace').textContent=stats&&stats.rate>0?stats.rate.toFixed(1)+' /hr':'—';
 $('finishEstimate').textContent=stats?.finish||'—';$('finishEstimate').classList.toggle('behind',!!stats?.late);
 $('workDayLabel').textContent='YOUR WORK · '+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',day:'numeric',month:'short'}).format(new Date());
 $('progressMeta').textContent=daily?Math.max(0,daily.target-daily.completed)+' remaining · '+daily.rmas+' RMAs':'Sign in for your daily total';
}
async function updatePerformance(){
 requireTeam();lastDay=londonDay();daily=await cloud.rpc('daily_metrics',{day:lastDay});
 renderDailyCard();
 $('performanceDetail').innerHTML='<div class="metric-grid">'+[['Completed',daily.completed],['Target',daily.target],['RMAs',daily.rmas],['Remaining',Math.max(0,daily.target-daily.completed)]].map(([k,v])=>'<div><strong>'+v+'</strong><span>'+k+'</span></div>').join('')+'</div>';
 const rows=await cloud.select('inspections',new URLSearchParams({author:'eq.'+user.id,work_date:'eq.'+lastDay,order:'created_at.desc',limit:'1000'}).toString());$('todayRows').innerHTML=rows.map(x=>'<div class="row">'+esc(x.workflow)+' · '+esc(x.reference||x.note)+' <b>'+esc(x.contribution>0?'+'+x.contribution:x.contribution)+'</b></div>').join('')||'<p class="muted">No completed work recorded today.</p>';
}
async function complete(){
 requireTeam();if(saved)return;if(!pending){
  const missingBrand=!normalize($('brand').value),missingReference=!normalize($('reference').value);
  if(missingBrand||missingReference){alert(missingBrand&&missingReference?'Select a watch brand and enter the case reference / model before saving.':missingBrand?'Select a watch brand before saving.':'Enter the case reference / model before saving.');const field=$(missingBrand?'brand':'reference');field.scrollIntoView({block:'center'});field.focus({preventScroll:true});return;}
  if(!(await confirmMissingClasp('save')))return;
  enforceSafety();const record=collect();if(!record.brand||!record.reference)throw new Error('Enter the watch brand and reference before completing an inspection. For an unrecorded RMA use + RMA.');
  generate();const referenceRule=matchingRule(intelligence.rules,record.brand,record.reference);pending={...record,note:$('note').value};pendingResearch=needsResearch(referenceRule,record.workflow)?{brand:record.brand,reference:record.reference,question:'Automatically captured when completing an inspection. '+(referenceRule?'Partial/family mapping requires review.':'No researched mapping found.')+' Serial: '+(record.serial||'not recorded')+'. Observed calibre: '+(record.details.calibre||'not recorded')+'. '+(record.details.issue||''),author:user.id}:null;lockBench(true);autosave();
 }
 try{if(pendingResearch){await cloud.insert('research_queue',pendingResearch,{query:'on_conflict=brand,reference',prefer:'resolution=ignore-duplicates,return=representation'});pendingResearch=null;autosave();}await cloud.insert('inspections',pending,{query:'on_conflict=id',prefer:'resolution=ignore-duplicates,return=representation'});const check=await cloud.select('inspections','id=eq.'+pending.id);if(!check.length)throw new Error('Save could not be confirmed. Retry this same inspection.');}
 catch(e){$('complete').textContent='Retry saving this inspection';$('saveState').textContent='Not confirmed — draft retained';throw e;}
 saved=true;pending=null;$('saveState').textContent='Saved to shared inspection log';$('complete').disabled=true;$('complete').textContent='Inspection saved';localStorage.removeItem('benchauth.draft');status('Inspection saved once.');
 let refreshError;try{await updatePerformance();}catch(e){refreshError=e;}
 await reset();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});$('brand').focus({preventScroll:true});
 status(refreshError?'Inspection saved. Ready for the next watch; progress refresh failed. Use Performance → Refresh.':'Inspection saved. Ready for the next watch.',!!refreshError);
}
function showEntry(title,help,fn,initial='',evidence=false){requireTeam();entryAction=fn;entryId=crypto.randomUUID();$('entryTitle').textContent=title;$('entryHelp').textContent=help;$('entryValue').value=initial;$('entryEvidence').value='';$('entryEvidenceLabel').hidden=!evidence;$('entryStatus').textContent='';$('entryDialog').showModal();}
function renderReferences(){
 const q=normalize($('referenceSearch').value);const filtered=intelligence.rules.filter(x=>!q||normalize([x.brand,x.family,x.model,x.baseReference,(x.refs||[]).join(' '),x.calibreDisplay,(x.calibre||[]).join(' ')].join(' ')).includes(q));
 $('referenceRows').innerHTML='<p class="muted">'+filtered.length+' reference rules · showing first 60 matches</p>'+filtered.slice(0,60).map(x=>'<article class="row"><div class="heading"><strong>'+esc(x.brand)+' · '+esc(x.family||x.model||'Reference guidance')+'</strong><span class="pill">'+esc(x.benchStatus==='verified'?'VERIFIED':'IMPORTED')+'</span></div><p>'+esc(x.baseReference||(x.refs||[]).join(' / ')||x.pattern?.source||'')+'</p><p>'+esc(x.calibreDisplay||(x.calibre||[]).join(' / '))+' · '+esc(x.production||'')+'</p><details><summary>Bench detail and source</summary><p>'+esc(x.notes||x.periodNote||'')+'</p><p>'+esc(x.source||'WatchAuthPro research')+'</p>'+link(x.sourceUrl,'Source')+'</details></article>').join('');
}
function renderLogs(){
 const q=normalize($('logSearch').value);$('inspectionRows').innerHTML=logs.filter(x=>!q||normalize([x.brand,x.reference,x.serial,x.note].join(' ')).includes(q)).map(x=>'<article class="row"><div class="heading"><strong>'+esc(x.brand||x.workflow)+' · '+esc(x.reference||'')+'</strong><span class="pill">'+esc(x.workflow)+' · '+esc(x.work_date)+'</span></div><p>'+esc(x.serial||'')+' · '+esc(x.outcome)+' · '+esc(new Date(x.created_at).toLocaleString('en-GB'))+'</p><div class="actions"><button type="button" class="secondary" data-copy-saved-note="'+esc(x.id)+'"'+(typeof x.note==='string'&&x.note.trim()?'':' disabled')+'>Copy previous note</button><span class="muted" data-copy-note-status role="status"></span></div><details><summary>Saved note and verification details</summary><pre data-saved-note tabindex="-1">'+esc(x.note||'')+'</pre><p>'+esc(JSON.stringify(x.details,null,2))+'</p></details></article>').join('')||'<p class="muted">No matching saved inspections in the loaded history.</p>';
}
$('inspectionRows').addEventListener('click',event=>{
 const button=event.target.closest('[data-copy-saved-note]');if(!button||button.disabled)return;
 action(button,async()=>{
  requireTeam();const row=logs.find(x=>String(x.id)===button.dataset.copySavedNote);
  if(typeof row?.note!=='string'||!row.note.trim())return;
  const article=button.closest('article'),message=article.querySelector('[data-copy-note-status]');
  try{await navigator.clipboard.writeText(row.note);message.textContent='Previous note copied.';}
  catch{const details=article.querySelector('details'),note=article.querySelector('[data-saved-note]');details.open=true;note.focus();const range=document.createRange();range.selectNodeContents(note);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);message.textContent='Note selected. Press Ctrl+C (or use Copy on your device).';}
 });
});
function renderCounterfeits(){
 const q=normalize($('counterfeitSearch').value);const rows=counterfeits.filter(x=>!q||normalize([x.brand,x.reference,x.serial,x.indicators].join(' ')).includes(q));
 $('counterfeitRows').innerHTML=rows.map(x=>'<article class="row" id="replica-report-'+esc(x.id)+'"><div class="heading"><strong>'+esc(x.brand)+' · '+esc(x.reference)+'</strong><span class="pill">Report: '+esc(x.status)+'</span></div><p class="replica-label">Replica / user reported</p><p>'+esc(x.serial||'')+'</p><p>'+esc(x.indicators)+'</p>'+link(x.evidence_url,'Evidence/source')+'<p>'+esc(new Date(x.created_at).toLocaleString('en-GB'))+'</p><div class="actions">'+(x.author===user?.id||member?.role==='admin'?'<button type="button" class="secondary" data-add-replica="'+esc(x.id)+'">Add replica photos / camera</button>':'')+(member?.role==='admin'?'<button type="button" class="secondary" data-review-table="counterfeit_register" data-id="'+esc(x.id)+'" data-value="reviewed">Mark report reviewed</button><button type="button" class="secondary" data-review-table="counterfeit_register" data-id="'+esc(x.id)+'" data-value="rejected">Reject report</button><button type="button" class="secondary" data-review-table="counterfeit_register" data-id="'+esc(x.id)+'" data-value="unreviewed">Reset report review</button>':'')+'</div><details data-replica-details="'+esc(x.id)+'"><summary>Replica photo gallery — team only</summary><div data-replica-gallery></div></details></article>').join('')||'<p class="muted">No matching register entries.</p>';
 $('counterfeitRows').querySelectorAll('[data-replica-details]').forEach(details=>details.addEventListener('toggle',()=>{if(details.open)replicaGallery.render(details.querySelector('[data-replica-gallery]'),rows.find(x=>x.id===details.dataset.replicaDetails));}));
}
const researchDetails=createResearchDetails({cloud,requireTeam,getUser:()=>user});
document.getElementById('researchRows').addEventListener('click',e=>{const b=e.target.closest('[data-research-details]');if(b)action(b,async()=>{const row=researchRequests.find(x=>x.id===b.dataset.researchDetails);if(row)await researchDetails.open(row);});});
function renderResearchQueue(){
 const resolved=researchRequests.filter(x=>x.status==='resolved').length,active=researchRequests.length-resolved,showResolved=$('showResolvedResearch').checked;
 $('researchSummary').textContent=active+' active · '+resolved+' resolved';
 $('researchRows').innerHTML=researchRequests.filter(x=>showResolved||x.status!=='resolved').map(x=>'<article class="row"><div class="heading"><strong>'+esc(x.brand)+' · '+esc(x.reference)+'</strong><span class="pill">'+esc(x.status)+'</span></div><p>'+esc(x.question)+'</p>'+researchOutcomeHTML(researchReviews,x)+'<button type="button" class="secondary" data-research-details="'+esc(x.id)+'">View entered details</button><small>'+esc(new Date(x.created_at).toLocaleString('en-GB'))+'</small>'+(member?.role==='admin'?'<div class="actions">'+(x.status==='resolved'?'<button class="secondary" data-review-table="research_queue" data-id="'+esc(x.id)+'" data-value="open">Reopen</button>':'<button class="secondary" data-review-table="research_queue" data-id="'+esc(x.id)+'" data-value="researching">Researching</button><button class="secondary" data-review-table="research_queue" data-id="'+esc(x.id)+'" data-value="resolved">Mark resolved</button>')+'</div>':'')+'</article>').join('')||'<p class="muted">'+(showResolved?'No reference research requests yet.':'No active reference research requests.')+'</p>';
}
async function allRows(table){let rows=[];for(let offset=0;;offset+=500){const batch=await cloud.select(table,'order=created_at.desc,id&limit=500&offset='+offset);rows.push(...batch);if(batch.length<500)break;}return rows;}
async function refreshTab(tab,more=false){
 if(tab==='references'){renderReferences();return;}if(tab==='bench')return;requireTeam();
 if(tab==='performance'){await updatePerformance();return;}
 if(tab==='inspections'){if(!more)logs=[];const batch=await cloud.select('inspections','order=created_at.desc,id&limit=100&offset='+logs.length);logs.push(...batch);$('moreInspections').hidden=batch.length<100;renderLogs();}
 if(tab==='research'){const account=user.id;await loadSharedRules();const rows=await allRows('research_queue');if(!member||user?.id!==account)return;researchRequests=rows;renderResearchQueue();}
 if(tab==='counterfeit'){counterfeits=await allRows('counterfeit_register');renderCounterfeits();}
}
function downloadCsv(rows){const keys=['id','work_date','workflow','brand','reference','serial','outcome','note'];const cell=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const text=[keys,...rows.map(r=>keys.map(k=>r[k]))].map(r=>r.map(cell).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='benchauth-inspections-'+londonDay()+'.csv';a.click();URL.revokeObjectURL(url);}

const reviewButton=document.createElement('button');reviewButton.id='reviewReference';reviewButton.className='secondary';reviewButton.textContent='Add reviewed mapping';reviewButton.hidden=true;$('references').querySelector('.panel').prepend(reviewButton);
$('conditions').innerHTML=conditionNames.map((name,i)=>'<label><input type="checkbox" value="'+esc(name)+'">'+esc(name)+' <small>MC'+(i+1)+'</small></label>').join('');
$('componentChecks').innerHTML=componentNames.map((x,i)=>'<label>'+esc(x)+'<select id="component'+i+'"><option value="">Not recorded</option><option>Checked</option><option>Concern</option><option>Not applicable</option></select></label>').join('');
$('brand').addEventListener('input',syncBrandButtons);
$('identifyPanel').addEventListener('click',e=>{const b=e.target.closest('[data-brand-choice]');if(!b||pending||saved)return;$('brand').value=b.dataset.brandChoice;$('brand').dispatchEvent(new Event('input',{bubbles:true}));$('reference').focus();});
inputIds.forEach(id=>$(id).addEventListener('input',()=>{if(pending||saved)return;if(id==='movementType')movementTypeManual=true;if(['brand','reference'].includes(id)){identity=null;rule=null;lookupVersion++;$('watchInfo').hidden=true;$('calibreChoices').hidden=true;setIntelligenceExpanded(false);$('teamNotes').textContent='';}renderReplicaFlags();const s=enforceSafety();if(s&&$('watchInfo').hidden)renderInfo();compare();if(!noteDirty)generate();autosave();if(['serial','clasp'].includes(id)&&identity){clearTimeout(serialTimer);serialTimer=setTimeout(()=>lookup().catch(e=>status(e.message,true)),400);}}));
$('omegaSeries').addEventListener('change',()=>{serialGuidance();});
document.querySelectorAll('#conditions input').forEach(x=>x.addEventListener('change',()=>{enforceSafety();if(!$('watchInfo').hidden)renderCurrentPhotographs();updateWatchInformationButton();compare();generate();autosave();}));
document.querySelectorAll('#componentChecks select').forEach(x=>x.addEventListener('change',autosave));
$('note').addEventListener('input',()=>{noteDirty=true;autosave();});
bind('lookup',async()=>{if(identity&&!$('watchInfo').hidden){setIntelligenceExpanded($('intelligenceContent').hidden);return;}await lookup();});$('reference').addEventListener('keydown',e=>{if(e.key==='Enter')action($('lookup'),lookup);});
document.querySelectorAll('.sample').forEach(b=>b.addEventListener('click',()=>action(b,async()=>{if(!(await reset()))return;$('brand').value=b.dataset.brand;$('reference').value=b.dataset.ref;syncBrandButtons();await lookup();})));
bind('copyReference',()=>copyIdentifier('reference','Reference'));bind('copySerial',()=>copyIdentifier('serial','Serial'));
async function copyIdentifier(id,label){const value=$(id).value.trim();if(!value){status('Enter a '+label.toLowerCase()+' first.');return;}try{await navigator.clipboard.writeText(value);status(label+' copied.');}catch{$(id).focus();$(id).select();status('Press Ctrl+C to copy the '+label.toLowerCase()+'.',true);}}
bind('suggestCalibre',()=>{if(pending||saved)return;const current=matchingRule(intelligence.rules,$('brand').value,$('reference').value);const stop=safetyRule(intelligence.safety,$('brand').value,$('reference').value,current?.family||'');if(stop||selectedConditions().includes('External only')){status('External inspection only — do not record an unobserved internal calibre.');return;}const choices=[...new Set((current?.calibre||[]).map(x=>String(x).replace(/^(?:CALIBRE|CAL)\.?\s*/i,'').trim()).filter(Boolean))];$('calibreChoices').hidden=false;if(!choices.length){$('calibreChoices').textContent='No supported calibre mapping for this reference.';return;}$('calibreChoices').innerHTML='<p>'+esc(current?.manualReview||current?.collectionOnly?'Family / review options — confirm the exact movement physically.':'Select only the calibre you have physically confirmed.')+'</p><div class="actions">'+choices.map(x=>'<button type="button" class="secondary" data-calibre-choice="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>';});
$('calibreChoices').addEventListener('click',e=>{const b=e.target.closest('[data-calibre-choice]');if(!b||pending||saved||$('calibre').disabled)return;$('calibre').value=b.dataset.calibreChoice;$('calibre').dispatchEvent(new Event('input',{bubbles:true}));$('calibreChoices').hidden=true;$('calibre').focus();});
bind('regenerate',()=>{generate(true);autosave();});bind('complete',complete);
bind('copyNote',async()=>{if(!(await confirmMissingClasp('copy')))return;generate();try{await navigator.clipboard.writeText($('note').value);status('Note copied.');}catch{$('note').focus();$('note').select();status('Select the note and press Ctrl+C.',true);}});
bind('saveTeamNote',async()=>{requireTeam();if(!identity)throw new Error('Load the current reference first.');const note=$('teamNote').value.trim();if(!note)throw new Error('Enter one useful observation.');const key=JSON.stringify({...identity,note});let cached;try{cached=JSON.parse(localStorage.getItem('benchauth.pending-note'));}catch{}const id=cached?.key===key?cached.id:crypto.randomUUID();localStorage.setItem('benchauth.pending-note',JSON.stringify({key,id}));await cloud.insert('bench_notes',{id,...identity,note,author:user.id},{query:'on_conflict=id',prefer:'resolution=ignore-duplicates,return=representation'});localStorage.removeItem('benchauth.pending-note');$('teamNote').value='';await lookup();status('Observation saved for the team, labelled unverified.');});
bind('queueReference',()=>{if(!identity)throw new Error('Load the current reference first.');showEntry('Research this reference','Describe what is missing or needs checking.',async(text)=>{await cloud.insert('research_queue',{...identity,question:text,author:user.id},{query:'on_conflict=brand,reference',prefer:'resolution=ignore-duplicates,return=representation'});status('Reference is in the shared research queue.');},'Missing or uncertain reference / movement information.');});
let reportDraft=null,reportBusy=false;
function startReplica(){
 const watch=identityKey();
 for(const field of ['brand','reference'])if(!watch[field]){
  $(field).focus();alert('Enter the '+(field==='brand'?'brand':'reference or model')+' before registering a replica.');return;
 }
 requireTeam();
 reportDraft={id:crypto.randomUUID(),...watch,serial:normalize($('serial').value),author:user.id,status:'unreviewed'};
 $('reportForm').reset();
 $('reportWatch').textContent=['brand','reference','serial'].map(id=>$(id).value.trim()).filter(Boolean).join(' · ');
 $('reportReason').value=$('issue').value.trim();
 $('reportLink').parentElement.open=false;
 $('reportError').textContent='';
 $('reportDialog').showModal();
 $('reportReason').focus();
}
bind('quickReplica',startReplica);
bind('registerCounterfeit',startReplica);
$('reportCancel').onclick=()=>$('reportDialog').close();
$('reportDialog').oncancel=e=>{if(reportBusy)e.preventDefault();};
$('reportForm').onsubmit=async e=>{
 e.preventDefault();
 if(reportBusy)return;
 const indicators=$('reportReason').value.trim() || 'No observations recorded.';
 const photos=e.submitter===$('reportPhotos');
 const record={...reportDraft,indicators,evidence_url:$('reportLink').value.trim()||null};
 const controls=Array.from(e.currentTarget.elements);
 reportBusy=true;controls.forEach(el=>el.disabled=true);
 $('reportError').textContent='Saving…';
 try{
  if(user?.id!==record.author||!member)throw new Error('Sign in again and reopen the report.');
  await cloud.insert('counterfeit_register',record,{query:'on_conflict=id',prefer:'resolution=ignore-duplicates,return=representation'});
 }catch(err){$('reportError').textContent=err.message;return;}
 finally{reportBusy=false;controls.forEach(el=>el.disabled=false);}
 $('reportDialog').close();
 status('Replica report saved for review. Your inspection is still open.');
 if(photos)replicaGallery.open(record);
 lookup().catch(()=>status('Replica report saved. Refresh Watch information to see the warning.'));
};
bind('addRma',()=>{requireTeam();$('rmaDialog').showModal();});
function getWorkday(){try{const p=JSON.parse(localStorage.getItem('benchauth.workday.'+(user?.id||'guest')));if(p){workdayBlocks(p);return p;}}catch{}return structuredClone(defaultWorkday);}
function addBreakRow(value={start:'',end:''}){const row=document.createElement('div');row.className='workday-break fields';for(const key of ['start','end']){const label=document.createElement('label');label.textContent=key==='start'?'Break start':'Break finish';const input=document.createElement('input');input.type='time';input.required=true;input.dataset.breakTime=key;input.value=value[key];label.append(input);row.append(label);}const remove=document.createElement('button');remove.type='button';remove.className='secondary';remove.textContent='Remove break';remove.addEventListener('click',()=>row.remove());row.append(remove);$('workdayBreaks').append(row);}
function openWorkday(){requireTeam();const p=getWorkday();$('workdayGoal').value=daily?.target||50;$('workdayStart').value=p.start;$('workdayEnd').value=p.end;$('workdayBreaks').replaceChildren();p.breaks.forEach(addBreakRow);$('workdayStatus').textContent='';$('workdayDialog').showModal();}
bind('targetButton',openWorkday);bind('workdayButton',openWorkday);bind('workdayClose',()=>$('workdayDialog').close());bind('workdayAddBreak',()=>addBreakRow());
$('workdayForm').addEventListener('submit',async event=>{event.preventDefault();const submit=event.submitter;await action(submit,async()=>{try{requireTeam();const author=user.id,target=Number($('workdayGoal').value),plan={start:$('workdayStart').value,end:$('workdayEnd').value,breaks:[...$('workdayBreaks').children].map(row=>({start:row.querySelector('[data-break-time="start"]').value,end:row.querySelector('[data-break-time="end"]').value}))};if(!Number.isInteger(target)||target<1||target>500)throw new Error('Enter a total goal from 1 to 500.');workdayBlocks(plan);await cloud.insert('daily_targets',{author,work_date:londonDay(),target},{query:'on_conflict=author,work_date',prefer:'resolution=merge-duplicates,return=representation'});localStorage.setItem('benchauth.workday.'+author,JSON.stringify(plan));await updatePerformance();$('workdayDialog').close();status('Workday goal, times and breaks saved.');}catch(e){$('workdayStatus').textContent=e.message;throw e;}});});
bind('correction',()=>showEntry('Correct today’s count','Enter a signed number and a reason, for example: -1 | RMA counted twice. The correction is retained in the work log.',async(text)=>{const m=text.match(/^([+-]?\d+)\s*\|\s*(.+)$/s);if(!m||!Number(m[1])||Math.abs(Number(m[1]))>50)throw new Error('Use a signed count from -50 to +50 followed by | and a reason.');await cloud.insert('inspections',{id:entryId,author:user.id,workflow:'correction',note:m[2].trim(),contribution:Number(m[1])},{query:'on_conflict=id',prefer:'resolution=ignore-duplicates,return=representation'});await updatePerformance();status('Count correction saved with its reason.');}));
$('showResolvedResearch').addEventListener('change',renderResearchQueue);
bind('exportResearch',async()=>{requireTeam();const account=user.id,includeInspections=$('exportResearchDetails').checked;$('exportResearchStatus').textContent='Preparing current shared requests…';try{const requests=await allRows('research_queue');const inspections=includeInspections&&requests.some(x=>x.status!=='resolved')?await allRows('inspections'):[];if(user?.id!==account||!member)throw new Error('Sign in again before exporting team data.');researchRequests=requests;renderResearchQueue();const pack=researchPack(requests,inspections,{includeInspections});if(!pack.requestCount){$('exportResearchStatus').textContent='No active requests to export.';return;}showResearchPack(pack);$('exportResearchStatus').textContent='Prepared '+pack.requestCount+' active requests. Download or copy the export for our chat. Queue statuses are unchanged.';}catch(e){$('exportResearchStatus').textContent='Export failed: '+e.message;throw e;}});
bind('performanceRefresh',updatePerformance);bind('moreInspections',()=>refreshTab('inspections',true));bind('exportLogs',()=>{requireTeam();downloadCsv(logs);status('Loaded inspection history exported.');});
for(const [id,fn] of [['referenceSearch',renderReferences],['logSearch',renderLogs],['counterfeitSearch',renderCounterfeits]])$(id).addEventListener('input',fn);
document.querySelectorAll('[data-refresh]').forEach(b=>b.addEventListener('click',()=>action(b,()=>refreshTab(b.dataset.refresh))));
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>action(b,async()=>{$('workspaceSelect').value=b.dataset.tab;document.querySelectorAll('.tab').forEach(t=>t.hidden=t.id!==b.dataset.tab);document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));await refreshTab(b.dataset.tab);})));
$('workspaceSelect').addEventListener('change',()=>document.querySelector('[data-tab="'+$('workspaceSelect').value+'"]').click());
$('accountButton').addEventListener('click',()=>{authStatus('');$('accountDialog').showModal();});$('closeAccount').addEventListener('click',()=>{$('accountDialog').close();$('password').value='';});
$('authForm').addEventListener('submit',async e=>{e.preventDefault();await action(e.submitter,async()=>{try{await cloud.signIn($('email').value.trim(),$('password').value);$('password').value='';await connect();authStatus(member?'Signed in.':'Your account needs team access from an administrator.',!member);if(member){status('');$('accountDialog').close();}}catch(e){authStatus(e.message,true);}});});
bind('signup',async()=>{try{if(!$('email').checkValidity()||!$('password').checkValidity())throw new Error('Enter a valid email and a password of at least eight characters.');const result=await cloud.signUp($('email').value.trim(),$('password').value);$('password').value='';if(result.access_token){cloud.setSession({...result,expires_at:Date.now()/1000+result.expires_in});await connect();}authStatus('Account request submitted. Confirm the email, then sign in. If its link redirects to localhost, paste the original confirmation link in the section below.');}catch(e){authStatus(e.message,true);}});
bind('confirmAccount',async()=>{try{await cloud.confirmLink($('confirmLink').value);$('confirmLink').value='';await connect();authStatus('Email confirmed.');if(member){status('');$('accountDialog').close();}}catch(e){authStatus(e.message,true);}});
bind('signout',async()=>{researchDetails.clear();replicaGallery.clear();await cloud.signOut();logs=[];counterfeits=[];researchRequests=[];$('showResolvedResearch').checked=false;$('researchSummary').textContent='';$('exportResearchStatus').textContent='';$('exportResearchDetails').checked=true;['inspectionRows','counterfeitRows','researchRows','teamNotes','todayRows','performanceDetail'].forEach(id=>$(id).replaceChildren());await connect();status('Signed out.');});
bind('addMember',async()=>{try{const email=$('memberEmail').value.trim().toLowerCase();if(!email||!$('memberEmail').checkValidity())throw new Error('Enter a valid account email.');await cloud.insert('team_members',{email,role:'member'},{prefer:'return=minimal'});$('memberEmail').value='';authStatus('Team access granted. They can create their own account here.');}catch(e){authStatus(e.message,true);}});
$('entryCancel').addEventListener('click',()=>$('entryDialog').close());
$('entryForm').addEventListener('submit',async e=>{e.preventDefault();const btn=e.submitter;btn.disabled=true;try{const text=$('entryValue').value.trim();if(!text)throw new Error('Enter the requested information.');await entryAction(text,$('entryEvidence').value.trim());$('entryDialog').close();}catch(e){$('entryStatus').textContent=e.message;}finally{btn.disabled=false;}});
window.addEventListener('beforeunload',()=>autosave());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&member)updatePerformance().catch(e=>status(e.message,true));});
setInterval(()=>{if(member){if(lastDay!==londonDay())updatePerformance().catch(e=>status(e.message,true));else if(daily)renderDailyCard();}},60000);
function renderBrandChoices(){const brands=brandChoices(intelligence.rules.concat(intelligence.safety,researchReviews),['TUDOR','ROLEX','OMEGA','BREITLING','CARTIER','TAGHEUER']);$('otherBrandButtons').innerHTML=brands.map(x=>'<button type="button" data-brand-choice="'+esc(x)+'" aria-pressed="false">'+esc(x)+'</button>').join('');syncBrandButtons();updateWatchInformationButton();}
async function init(){
 try{const [data,pictures]=await Promise.all([fetch('intelligence.json?v=photos01',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('Reference database unavailable.');return r.json();}),fetch('samples.json?v=photos01').then(r=>r.json())]);intelligence=data;const researched=await fetch('rolex-126505.json?v=photos01').then(r=>{if(!r.ok)throw new Error('Daytona research unavailable.');return r.json();});intelligence.rules=intelligence.rules.filter(r=>!(r.brand==='ROLEX'&&(r.refs||[]).includes('126505'))).concat([{...researched,benchStatus:'verified'}]);const updates=await fetch('research-updates-20261008.json?v=photos01',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('Reviewed research unavailable.');return r.json();});intelligence.rules=updates.concat(intelligence.rules);localRules=intelligence.rules.slice();const catalogue=await fetch('photographs.json?v=photos01',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('Photograph catalogue unavailable.');return r.json();});photographs=catalogue.photographs;samples=pictures;
 renderBrandChoices();renderReferences();
 let draft;try{draft=JSON.parse(localStorage.getItem('benchauth.draft'));}catch{}
 if(draft){inspectionId=draft.inspectionId||inspectionId;for(const [k,v]of Object.entries(draft.values||{}))if($(k))$(k).value=v;document.querySelectorAll('#conditions input').forEach(x=>x.checked=draft.conditions?.includes(x.value));(draft.components||[]).forEach((v,i)=>$('component'+i).value=v);$('note').value=draft.note||'';noteDirty=!!draft.noteDirty;pending=draft.pending||null;pendingResearch=draft.pendingResearch||null;movementTypeManual=draft.movementTypeManual??!!$('movementType').value;enforceSafety();if(pending){lockBench(true);$('complete').textContent='Retry saving this inspection';}status('Previous unsaved inspection draft restored.');}
 syncBrandButtons();cloud.callback();await connect();if($('brand').value&&$('reference').value)await lookup();
 }catch(e){status(e.message,true);}
}
document.addEventListener('click',e=>{
 const add=e.target.closest('[data-add-replica]');if(add)action(add,()=>replicaGallery.open(counterfeits.find(x=>x.id===add.dataset.addReplica)));
 const open=e.target.closest('[data-open-replica]');if(open)action(open,async()=>{requireTeam();$('counterfeitSearch').value='';document.querySelector('[data-tab="counterfeit"]').click();await refreshTab('counterfeit');const details=document.querySelector('[data-replica-details="'+open.dataset.openReplica+'"]');if(details){details.open=true;details.scrollIntoView({block:'center'});}});
 const b=e.target.closest('[data-review-table]');if(b)action(b,async()=>{requireTeam();await cloud.update(b.dataset.reviewTable,b.dataset.id,{status:b.dataset.value});await refreshTab(b.dataset.reviewTable==='research_queue'?'research':'counterfeit');if(identity&&b.dataset.reviewTable==='counterfeit_register')await lookup();status('Review status saved.');});
});
bind('reviewReference',()=>{requireTeam();$('reviewBrand').value=$('brand').value;$('reviewRef').value=$('reference').value;$('reviewStatus').textContent='';$('reviewDialog').showModal();});
$('reviewCancel').addEventListener('click',()=>$('reviewDialog').close());
$('reviewForm').addEventListener('submit',async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{requireTeam();if(member.role!=='admin')throw new Error('Reviewer access required.');const brand=$('reviewBrand').value.trim(),reference=normalize($('reviewRef').value),calibre=$('reviewCalibres').value.split(',').map(x=>x.trim()).filter(Boolean);const data={brand,refs:[reference],family:$('reviewModel').value.trim(),calibre,calibreDisplay:calibre.join(' / '),production:$('reviewPeriod').value.trim(),notes:$('reviewNotes').value.trim(),source:$('reviewSource').value.trim(),sourceUrl:$('reviewUrl').value,confidence:'Reviewed source-backed mapping',reviewer:user.id};await cloud.insert('reference_facts',{brand:normalize(brand),reference,data,status:'verified',source:data.source,verified_at:new Date().toISOString()},{query:'on_conflict=brand,reference',prefer:'resolution=merge-duplicates,return=representation'});await loadSharedRules();if(identity)await lookup();$('reviewDialog').close();status('Reviewed reference intelligence saved for the team.');}catch(e){$('reviewStatus').textContent=e.message;}finally{b.disabled=false;}});

const rmaFindings=[['Movement OK','Movement ticking during inspection; function OK.'],['Watch stopped','Watch stopped during inspection.'],['Intermittent stopping','Intermittent stopping observed during inspection.'],['Winding issue','Winding fault identified during inspection.'],['Crown / setting','Crown / setting fault identified during inspection.'],['Date / day','Date / day change fault identified during inspection.'],['Chronograph','Chronograph function / reset fault identified during inspection.'],['Quartz stopped','Quartz watch found stopped during inspection.'],['Bezel','Bezel fault identified during inspection.'],['Bracelet / clasp','Bracelet / clasp fault identified during inspection.'],['Water ingress','Evidence of water ingress found during inspection.'],['Condensation','Condensation observed under the crystal during inspection.'],['Cosmetic damage','Cosmetic damage noted during inspection.'],['Same fault','Previous fault confirmed again during return inspection.'],['New fault','New fault identified during return inspection following previous repair / service.'],['No fault found','No fault found during inspection.'],['Further inspection','Further inspection / diagnosis required.'],['Same condition returned','Watch returned in same condition as shipped to buyer.']];
let rmaId=crypto.randomUUID(),rmaPending=null;
try{const d=JSON.parse(localStorage.getItem('benchauth.rma-draft'));if(d){rmaId=d.id||rmaId;$('rmaNote').value=d.note||'';rmaPending=d.pending||null;}}catch{}
function saveRmaDraft(){try{localStorage.setItem('benchauth.rma-draft',JSON.stringify({id:rmaId,note:$('rmaNote').value,pending:rmaPending}));}catch{$('rmaStatus').textContent='Draft storage unavailable; keep this window open until saved.';}}
function syncRma(){document.querySelectorAll('[data-rma-finding]').forEach(b=>b.setAttribute('aria-pressed',String($('rmaNote').value.split(/\r?\n/).some(x=>x.trim()==='• '+rmaFindings[Number(b.dataset.rmaFinding)][1]))));$('rmaNote').disabled=!!rmaPending;$('rmaAdd').disabled=!!rmaPending;document.querySelectorAll('[data-rma-finding]').forEach(b=>b.disabled=!!rmaPending);$('rmaSave').textContent=rmaPending?'Retry saving same RMA':'Save RMA & count once';}
$('rmaQuick').innerHTML=rmaFindings.map(([label],i)=>'<button type="button" class="secondary" data-rma-finding="'+i+'" aria-pressed="false">'+esc(label)+'</button>').join('');
$('rmaQuick').addEventListener('click',e=>{const b=e.target.closest('[data-rma-finding]');if(!b||rmaPending)return;const line='• '+rmaFindings[Number(b.dataset.rmaFinding)][1],lines=$('rmaNote').value.split(/\r?\n/).filter(x=>x.trim());const i=lines.findIndex(x=>x.trim()===line);if(i>=0)lines.splice(i,1);else lines.push(line);$('rmaNote').value=lines.join('\n');syncRma();saveRmaDraft();});
$('rmaNote').addEventListener('input',()=>{syncRma();saveRmaDraft();});
$('rmaAdd').addEventListener('click',()=>{if(rmaPending)return;const t=$('rmaCustom').value.trim();if(t){$('rmaNote').value+=($('rmaNote').value?'\n':'')+'• '+t;$('rmaCustom').value='';syncRma();saveRmaDraft();}});
$('rmaClose').addEventListener('click',()=>$('rmaDialog').close());
$('rmaCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('rmaNote').value);$('rmaStatus').textContent='RMA note copied.';}catch{$('rmaNote').focus();$('rmaNote').select();$('rmaStatus').textContent='Press Ctrl+C to copy.';}});
bind('rmaSave',async()=>{requireTeam();if(!rmaPending){const note=$('rmaNote').value.trim();if(!note){$('rmaStatus').textContent='Record at least one inspection finding.';return;}rmaPending={id:rmaId,author:user.id,workflow:'rma',note,contribution:1};saveRmaDraft();syncRma();}try{await cloud.insert('inspections',rmaPending,{query:'on_conflict=id',prefer:'resolution=ignore-duplicates,return=representation'});const check=await cloud.select('inspections','id=eq.'+rmaId);if(!check.length)throw new Error('Save not confirmed. Retry this same RMA.');rmaPending=null;rmaId=crypto.randomUUID();$('rmaNote').value='';localStorage.removeItem('benchauth.rma-draft');syncRma();$('rmaStatus').textContent='RMA saved and counted once.';try{await updatePerformance();}catch{$('rmaStatus').textContent='RMA saved; refresh Performance to update the displayed total.';}}catch(e){$('rmaStatus').textContent=e.message;throw e;}});
syncRma();
await init();

let dayResetJob=null;
bind('startNewDay',async()=>{
 requireTeam();await updatePerformance();
 try{const cached=JSON.parse(localStorage.getItem('benchauth.day-reset'));dayResetJob=cached?.author===user.id&&cached?.day===londonDay()?cached:null;}catch{dayResetJob=null;}
 $('dayResetDescription').textContent=dayResetJob?'A previous reset is awaiting confirmation. Retry it to complete the same reset.':daily.completed===0?'Today’s count is already zero. Start with the current target of '+daily.target+'.':'Reset today’s displayed count of '+daily.completed+' to zero and start again? A dated adjustment will be added to your work log.';
 $('dayResetStatus').textContent='';$('dayResetConfirm').textContent=dayResetJob?'Retry reset':'Reset count & start';$('dayResetDialog').showModal();
});
bind('dayResetCancel',()=>{$('dayResetDialog').close();});
bind('dayResetConfirm',async()=>{
 requireTeam();
 if(!dayResetJob){await updatePerformance();dayResetJob={author:user.id,day:londonDay(),rows:resetCorrections(daily.completed,user.id,londonDay(),()=>crypto.randomUUID())};localStorage.setItem('benchauth.day-reset',JSON.stringify(dayResetJob));}
 if(dayResetJob.author!==user.id||dayResetJob.day!==londonDay()){dayResetJob=null;localStorage.removeItem('benchauth.day-reset');throw new Error('The workday changed. Close this dialog and start the new day again.');}
 try{
 if(dayResetJob.rows.length){await cloud.insert('inspections',dayResetJob.rows,{query:'on_conflict=id',prefer:'resolution=ignore-duplicates,return=representation'});const rows=await cloud.select('inspections',new URLSearchParams({select:'id',id:'in.('+dayResetJob.rows.map(x=>x.id).join(',')+')'}).toString());if(rows.length!==dayResetJob.rows.length)throw new Error('Reset not confirmed. Retry the same reset.');}
 await updatePerformance();dayResetJob=null;localStorage.removeItem('benchauth.day-reset');$('dayResetDialog').close();status('New day ready. Previous work remains in the inspection log.');
 }catch(e){$('dayResetStatus').textContent=e.message;$('dayResetConfirm').textContent='Retry reset';throw e;}
});

