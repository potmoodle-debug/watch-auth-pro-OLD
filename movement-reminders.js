import {normalize} from './core.js?v=helpers01';
  const RULES = [
    {
      brands: ['Seiko'],
      // Seiko's instruction index names each of these exact Kinetic calibres.
      // https://www.seikowatches.com/us-en/customerservice/instruction?language=en
      aliases: [/^(?:5J22|5J32|5M42|5M43|5M62|5M63|5M65|5M82|5M83|5M84|5M85)$/],
      expected: 'Kinetic / Autoquartz',
      label: 'Seiko Kinetic',
      note: 'Seiko documents this calibre as Kinetic.'
    },
    {
      brands: ['TAG Heuer', 'Heuer', 'Breitling', 'Hamilton'],
      aliases: [/^(?:CAL(?:IBRE)?\s*)?11$/i, /^(?:CAL(?:IBRE)?\s*)?12$/i, /^(?:CAL(?:IBRE)?\s*)?14$/i, /^(?:CAL(?:IBRE)?\s*)?15$/i],
      expected: 'automatic',
      label: 'Chronomatic Calibre 11/12/14/15',
      note: 'This family is AUTOMATIC, not manual-wind. Calibre 11 uses a micro-rotor automatic base movement.',
      confirm: true
    },
    {
      brands: ['Zenith'],
      aliases: [/^3019\s*PHC$/i, /^EL\s*PRIMERO$/i, /^ELPRIMERO$/i],
      expected: 'automatic',
      label: 'Zenith El Primero / 3019 PHC',
      note: 'The original El Primero is an AUTOMATIC integrated chronograph movement.',
      confirm: true
    },
    {
      brands: ['Seiko'],
      aliases: [/^6138(?:[-\s].*)?$/i, /^6139(?:[-\s].*)?$/i],
      expected: 'automatic',
      label: 'Seiko 6138 / 6139',
      note: 'These vintage Seiko chronograph calibres are AUTOMATIC, not manual-wind.',
      confirm: true
    },
    {
      brands: null,
      aliases: [/^(?:VALJOUX\s*)?7750$/i, /^(?:VALJOUX\s*)?7751$/i],
      expected: 'automatic',
      label: 'Valjoux 7750 / 7751',
      note: 'Valjoux 7750-family chronographs are AUTOMATIC.',
      confirm: false
    },
    {
      brands: null,
      aliases: [/^(?:LEMANIA\s*)?5100$/i],
      expected: 'automatic',
      label: 'Lemania 5100',
      note: 'Lemania 5100 is an AUTOMATIC chronograph calibre.',
      confirm: true
    },
    {
      brands: ['Omega'],
      aliases: [/^(?:CAL(?:IBRE)?\s*)?1040$/i, /^(?:CAL(?:IBRE)?\s*)?1041$/i, /^(?:CAL(?:IBRE)?\s*)?1045$/i],
      expected: 'automatic',
      label: 'Omega 1040 / 1041 / 1045',
      note: 'These Omega chronograph calibres are AUTOMATIC.',
      confirm: true
    },
    {
      brands: ['Omega'],
      aliases: [/^(?:CAL(?:IBRE)?\s*)?321$/i, /^(?:CAL(?:IBRE)?\s*)?861$/i, /^(?:CAL(?:IBRE)?\s*)?1861$/i, /^(?:CAL(?:IBRE)?\s*)?1863$/i, /^(?:CAL(?:IBRE)?\s*)?3861$/i],
      expected: 'manual',
      label: 'Omega 321 / 861 / 1861 / 1863 / 3861',
      note: 'These Speedmaster-family calibres are MANUAL-WIND, not automatic.',
      confirm: true
    },
    {
      brands: null,
      aliases: [/^(?:VALJOUX\s*)?72$/i, /^(?:VALJOUX\s*)?7730$/i, /^(?:VALJOUX\s*)?7733$/i, /^(?:VALJOUX\s*)?7734$/i, /^(?:VALJOUX\s*)?7736$/i],
      expected: 'manual',
      label: 'Valjoux 72 / 7730 / 7733 / 7734 / 7736',
      note: 'These classic Valjoux chronograph calibres are MANUAL-WIND.',
      confirm: true
    },
    {
      brands: null,
      aliases: [/^(?:LEMANIA\s*)?2310$/i, /^(?:LEMANIA\s*)?1873$/i],
      expected: 'manual',
      label: 'Lemania 2310 / 1873',
      note: 'These Lemania chronograph calibres are MANUAL-WIND.',
      confirm: true
    },
    {
      brands: null,
      aliases: [/^(?:VENUS\s*)?175$/i, /^(?:VENUS\s*)?178$/i],
      expected: 'manual',
      label: 'Venus 175 / 178',
      note: 'These vintage Venus chronograph calibres are MANUAL-WIND.',
      confirm: true
    }
  ];

function technologyKind(value){
 const text=String(value||'').toLowerCase();
 if(/spring drive/.test(text)){
  if(/manual|hand.?wind/.test(text))return 'manual Spring Drive';
  if(/automatic|self.?wind/.test(text))return 'automatic Spring Drive';
  return 'Spring Drive';
 }
 if(/kinetic|autoquartz/.test(text))return 'Kinetic / Autoquartz';
 if(/meca.?quartz/.test(text))return 'meca-quartz';
 if(/\bsolar\b/.test(text))return 'Solar quartz';
 if(/tuning.?fork/.test(text))return 'tuning-fork electronic';
 if(/electronic balance/.test(text))return 'electronic balance-wheel';
 if(/electro.?mechanical/.test(text))return 'electro-mechanical';
 const kinds=[
  [/automatic|self.?wind/,'automatic'],
  [/manual|hand.?wind/,'manual'],
  [/quartz/,'quartz']
 ].filter(([pattern])=>pattern.test(text));
 if(kinds.length===1)return kinds[0][1];
 // Automatic movements can also be wound by hand.
 if(kinds.length===2&&/automatic with manual winding/.test(text))return 'automatic';
 return '';
}

const calibreKey=value=>normalize(String(value||'').trim().replace(/^CAL(?:IBRE)?\.?\s+(?=\S)/i,''));

export function technologyReminder(brand,calibre,type,{rules=[],externalOnly=false}={}){
 if(externalOnly||/not opened/i.test(type)||!calibreKey(calibre))return null;
 const brandKey=normalize(brand);
 const observed=calibreKey(calibre);
 const kinds=new Set(rules.filter(rule=>normalize(rule.brand)===brandKey&&
  !rule.collectionOnly&&!/reference.dependent|not established|verify winding|requires physical/i.test(rule.technology||'')&&
  Array.isArray(rule.calibre)&&(rule.calibre.length===1||
   ['Spring Drive','manual Spring Drive','automatic Spring Drive','Kinetic / Autoquartz','Solar quartz'].includes(technologyKind(rule.technology)))&&
  rule.calibre.some(value=>calibreKey(value)===observed)
 ).map(rule=>technologyKind(rule.technology)).filter(Boolean));
 if(kinds.size>1)return {level:'caution',text:'Conflicting technology records for this observed calibre. Recheck the movement and exact execution.'};
 const legacyCalibre=String(calibre).trim().toUpperCase().replace(/^CAL(?:IBRE)?\.?\s+/,'').replace(/[^A-Z0-9-]+/g,' ').trim();
 const legacy=RULES.find(rule=>(rule.brands?.some(value=>normalize(value)===brandKey)||
  (!rule.brands&&/^(VALJOUX|LEMANIA|VENUS)\s/.test(legacyCalibre)))&&rule.aliases.some(pattern=>pattern.test(legacyCalibre)));
 const expected=[...kinds][0]||legacy?.expected;
 if(!expected)return {level:'notice',text:'Movement technology is unconfirmed for this observed calibre. Select it from your physical examination.'};
 const selected=technologyKind(type);
 const conflict=selected&&selected!==expected&&
  !(expected==='Spring Drive'&&selected.endsWith('Spring Drive'));
 return {
  expected,
  level:conflict?'caution':selected?'match':'notice',
  text:(kinds.size?'Observed calibre '+String(calibre).trim()+' — expected technology: '+expected+'.':legacy.label+': '+legacy.note)+
   (conflict?' Selected technology conflicts — recheck it.':!selected?' Select the movement technology after examining the watch.':'')
 };
}
