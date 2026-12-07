import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {matchingRule,safetyRule,movementResult,finalNote,metrics,londonDay} from '../core.js';
const j=JSON.parse(fs.readFileSync(new URL('../intelligence.json',import.meta.url)));
test('Partial Pelagos reference remains family guidance',()=>{const r=matchingRule(j.rules,'Tudor','25600T');assert.equal(r.calibreDisplay,'MT5612');assert.equal(r.manualReview,true);assert.match(r.notes,/INCOMPLETE/);});
test('Full Tudor catalogue reference resolves without losing suffix scope',()=>{const r=matchingRule(j.rules,'Tudor','M25600TN-0001');assert.ok(r);assert.equal(r.manualReview,true);assert.match(r.lookupScope,/variant/);});
test('Rolex bezel suffix preserves base-reference mapping with review scope',()=>{const r=matchingRule(j.rules,'Rolex','126610LN');assert.ok(r.calibre.includes('3235'));assert.equal(r.manualReview,true);});
test('Correct Breitling model and Cartier recovered mapping',()=>{assert.equal(matchingRule(j.rules,'Breitling','A13340').family,'Chrono SuperOcean');assert.match(matchingRule(j.rules,'Cartier','W31010M7').family,/Pasha/);});
test('Unknown references stay unknown and movement is not guessed',()=>{assert.equal(matchingRule(j.rules,'Tudor','ABC123'),null);assert.equal(movementResult(null,'MT5612'),null);});
test('Sinn safety covers gas-filled T1, oil-filled UX and unresolved EZM',()=>{for(const ref of ['T1','UX','EZM','403.010'])assert.ok(safetyRule(j.safety,'Sinn',ref));assert.equal(safetyRule(j.safety,'Rolex','T1'),null);});
test('Note includes observations, no inferred verification',()=>{const n=finalNote({brand:'Tudor',reference:'25600T',details:{conditions:['Dirty'],calibre:'MT5612',externalOnly:false},outcome:'recorded'});assert.match(n,/Movement condition: MC2/);assert.doesNotMatch(n,/Dirty/);assert.match(n,/Observed calibre: MT5612/);assert.doesNotMatch(n,/no discrepancy|reviewed|authenticated|verified/i);});
test('RMAs and corrections affect the same daily total',()=>{const m=metrics([{workflow:'authentication',contribution:1},{workflow:'rma',contribution:1},{workflow:'correction',contribution:-1}],50);assert.equal(m.completed,1);assert.equal(m.remaining,49);assert.equal(m.percent,2);assert.equal(m.rmas,1);});
test('London midnight and daylight saving boundaries',()=>{assert.equal(londonDay(new Date('2026-10-08T23:30:00Z')),'2026-10-09');assert.equal(londonDay(new Date('2026-12-08T23:30:00Z')),'2026-12-08');});

test('Generated note puts observations and exceptions in the first five lines',()=>{
 const note=finalNote({brand:'Rolex',reference:'126610LN',serial:'DEMO',outcome:'Further review',details:{
  movementType:'Automatic',calibre:'3235',clasp:'Oyster',overall:'Good',battery:'No',conditions:['Clean'],
  comments:'Check the crown before proceeding.',issue:'Crown does not seat.'
 }});
 assert.deepEqual(note.split('\n').slice(0,5),[
  'Observations: Check the crown before proceeding.','Rolex — Ref. 126610LN','Serial: DEMO',
  'Issue recorded: Crown does not seat.','Authenticator decision: Further review'
 ]);
 assert.match(note,/Movement condition: MC1/);
});
