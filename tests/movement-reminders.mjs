import assert from 'node:assert/strict';import {technologyReminder as check} from '../movement-reminders.js';
for(const [brand,calibre,expected] of [['TAG Heuer','11','automatic'],['Breitling','12','automatic'],['Zenith','3019 PHC','automatic'],['Seiko','6139','automatic'],['Omega','1045','automatic'],['Omega','3861','manual'],['Other','Valjoux 7750','automatic'],['Other','Lemania 5100','automatic'],['Other','Valjoux 7733','manual'],['Other','Lemania 2310','manual'],['Other','Venus 178','manual']]){assert.equal(check(brand,calibre,expected==='manual'?'Mechanical — Automatic (full rotor)':'Mechanical — Manual wind').level,'caution');assert.equal(check(brand,calibre,expected==='manual'?'Mechanical — Manual wind':'Mechanical — Automatic (full rotor)').level,'match');}
assert.equal(check('Rolex','11','Mechanical — Manual wind').level,'notice');assert.equal(check('Omega','3861','Unknown — Case not opened'),null);assert.equal(check('Omega','3861','').level,'notice');console.log('Movement technology conflicts, correct choices, brand scope and external-only suppression passed.');

const rules=[
 {brand:'Rolex',calibre:['3235'],technology:'Self-winding mechanical movement'},
 {brand:'Cartier',calibre:['157'],technology:'Quartz analogue'},
 {brand:'Omega',calibre:['3861'],technology:'Manual-winding Co-Axial chronograph'},
 {brand:'Grand Seiko',calibre:['9R65'],technology:'Spring Drive automatic'}
];
for(const [brand,calibre,type] of [
 ['Rolex','Cal. 3235','Mechanical — Automatic (full rotor)'],
 ['Cartier','157','Quartz — Analogue'],
 ['Omega','3861','Mechanical — Manual wind'],
 ['Grand Seiko','9R65','Spring Drive — Automatic']
]){
 assert.equal(check(brand,calibre,type,{rules}).level,'match');
 assert.equal(check(brand,calibre,'Meca-quartz',{rules}).level,'caution');
 assert.equal(check(brand,calibre,type,{rules,externalOnly:true}),null);
}
assert.match(check('Rolex','3235A','',{rules}).text,/unconfirmed/i);
assert.match(check('Other','7750','',{rules}).text,/unconfirmed/i);
assert.match(check('Rolex','3235','',{rules:[...rules,{brand:'Rolex',calibre:['3235'],technology:'Quartz'}]}).text,/conflicting/i);

const catalogue=await import('node:fs').then(({readFileSync})=>[
 ...JSON.parse(readFileSync(new URL('../intelligence.json',import.meta.url),'utf8')).rules,
 ...JSON.parse(readFileSync(new URL('../research-updates-20261008.json',import.meta.url),'utf8'))
]);
for(const [brand,calibre,expected,choice] of [
 ['Grand Seiko','9R65A','automatic Spring Drive','Spring Drive — Automatic'],
 ['Grand Seiko','9R31A','manual Spring Drive','Spring Drive — Manual wind'],
 ['Seiko','5M62','Kinetic / Autoquartz','Kinetic / Autoquartz'],
 ['Seiko','3X62','Solar quartz','Quartz — Solar'],
 ['TAG Heuer','TH50-00','Solar quartz','Quartz — Solar']
]){
 assert.equal(check(brand,calibre,'',{rules:catalogue}).expected,expected);
 assert.equal(check(brand,calibre,choice,{rules:catalogue}).level,'match');
 assert.equal(check(brand,calibre,'Mechanical — Automatic',{rules:catalogue}).level,'caution');
 assert.equal(check(brand,calibre,choice,{rules:catalogue,externalOnly:true}),null);
}
assert.equal(check('Seiko','5M62A','',{rules:catalogue}).expected,undefined);
assert.equal(check('Rolex','5M62','',{rules:catalogue}).expected,undefined);

for(const [brand,calibres,expected] of [
 ['Rolex',['3130','3135'],'automatic'],
 ['Seiko',['4R35','4R36','6R35','7S26'],'automatic'],
 ['Seiko',['V157','V175','V192'],'Solar quartz'],
 ['Grand Seiko',['9S65'],'automatic'],
 ['Hamilton',['H-10'],'automatic'],
 ['Hamilton',['H-50'],'manual'],
 ['Citizen',['E168'],'Solar quartz']
]){
 for(const calibre of calibres){
  assert.equal(check(brand,calibre,'',{rules:catalogue}).expected,expected);
  assert.equal(check(brand,calibre+'X','',{rules:catalogue}).expected,undefined);
  assert.equal(check('Other',calibre,'',{rules:catalogue}).expected,undefined);
 }
}

for(const [brand,calibres,expected] of [
 ['Breitling',['B01','Cal. B20','17'],'automatic'],
 ['Cartier',['1847 MC','1847MC','1904 MC','1904-PS MC'],'automatic'],
 ['TAG Heuer',['Calibre 5'],'automatic'],
 ['Tissot',['Powermatic 80'],'automatic'],
 ['Citizen',['8200'],'automatic'],
 ['Citizen',['H800'],'Solar quartz']
]){
 for(const calibre of calibres){
  assert.equal(check(brand,calibre,'',{rules:catalogue}).expected,expected);
  assert.equal(check(brand,calibre,'Mechanical — Manual wind',{rules:catalogue}).level,'caution');
  assert.equal(check(brand,calibre,'',{rules:catalogue,externalOnly:true}),null);
  assert.equal(check('Other',calibre,'',{rules:catalogue}).expected,undefined);
 }
}
assert.equal(check('Cartier','1904 ZZ MC','',{rules:catalogue}).expected,undefined);

const priorityCases=[
 ['Tudor','automatic',['T600','T601','T603']],
 ['Rolex','automatic',['1520','1570','2135','2235','2236','3035','3132','3185','3186','3255','4030','4161']],
 ['Rolex','quartz',['5035','5055']],
 ['Omega','automatic',['3303','3313']],
 ['Breitling','automatic',['B10','13','32']],
 ['Breitling','manual',['B09']],
 ['Breitling','quartz',['74','79']],
 ['Cartier','automatic',['1904PSMC','049']],
 ['Cartier','manual',['1917 MC','430 MC']],
 ['TAG Heuer','automatic',['7','1887','Heuer 02','TH20-00','TH31-00']]
];
assert.equal(priorityCases.reduce((count,[,,calibres])=>count+calibres.length,0),34);
for(const [brand,expected,calibres] of priorityCases){
 for(const calibre of calibres){
  const options={rules:catalogue};
  assert.equal(check(brand,calibre,'',options).expected,expected,brand+' '+calibre);
  const override=expected==='manual'?'Mechanical — Automatic':'Mechanical — Manual wind';
  assert.equal(check(brand,calibre,override,options).level,'caution');
  assert.equal(check(brand,calibre+'X','',options).expected,undefined);
  assert.equal(check(brand,calibre,'',{...options,externalOnly:true}),null);
 }
}
