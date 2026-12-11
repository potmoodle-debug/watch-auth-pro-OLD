import {normalize} from './core.js?v=helpers01';
  const RULES = [
    // https://www.breitling.com/us-en/watches/chronomat/chronomat-b01-42/AB0134101L1A1/
    // https://www.breitling.com/ir-en/watches/superocean-heritage/superocean-heritage-b20-automatic-46/AB2020121B1S1/
    // https://www.breitling.com/gb-en/watches/navitimer/navitimer-automatic-35/A17395161C1P1/
    {brands:['Breitling'],aliases:[/^(?:BREITLING )?(?:B ?01|01|B ?20|17)$/],expected:'automatic',label:'Breitling B01 / B20 / 17',note:'Automatic winding.'},
    // https://int.cartier.com/en/collections/watches/all-watches/santos-de-cartier-all/wssa0096-santos-de-cartier-watch.html
    // https://www.sothebys.com/en/buy/auction/2025/fine-watches-3/reference-3389-calibre-de-cartier-a-stainless-2
    {brands:['Cartier'],aliases:[/^(?:1847[ -]?MC|1904(?:[ -]PS)?[ -]?MC)$/],expected:'automatic',label:'Cartier 1847 MC / 1904 MC',note:'Automatic winding.'},
    // https://www.tagheuer.com/int/en/timepieces/collections/tag-heuer-carrera/39-mm-calibre-5-automatic/WBN2110.BA0639.html
    {brands:['TAG Heuer'],aliases:[/^5$/],expected:'automatic',label:'TAG Heuer Calibre 5',note:'Automatic winding.'},
    // https://www.tissotwatches.com/en-us/tissot-world-know-how.html
    {brands:['Tissot'],aliases:[/^POWERMATIC ?80$/],expected:'automatic',label:'Tissot Powermatic 80',note:'Automatic winding.'},
    // https://citizenwatch-global.com/support/simple_pdf/8200.pdf
    // https://citizenwatch-global.com/support/pdf/h800/e.pdf
    {brands:['Citizen'],aliases:[/^8200$/],expected:'automatic',label:'Citizen 8200',note:'Automatic winding.'},
    {brands:['Citizen'],aliases:[/^H800$/],expected:'Solar quartz',label:'Citizen H800 Eco-Drive',note:'Light-powered quartz.'},
    // Exact calibre identifiers from manufacturer specifications or original auction catalogues.
    // https://www.phillips.com/detail/rolex/HK080424/8001
    // https://content.rolex.com/dam/media/brochures/submariner/m116613lb-0005.pdf
    {brands:['Rolex'],aliases:[/^(3130|3135)$/],expected:'automatic',label:'Rolex 3130 / 3135',note:'Automatic winding.'},
    // https://www.seikowatches.com/us-en/-/media/Files/Common/Seiko/instructions/English/7/7S26/7S26.pdf
    // https://www.seikowatches.com/instructions/html/SEIKO_6R35_D_EN/BONDSYkqbeszsf
    {brands:['Seiko'],aliases:[/^(4R35|4R36|6R35|7S26)$/],expected:'automatic',label:'Seiko mechanical calibre',note:'Automatic winding.'},
    // https://www.seikowatches.com/us-en/customerservice/instruction?caliberNumber=&idx=V&language=en
    {brands:['Seiko'],aliases:[/^(V157|V175|V192)$/],expected:'Solar quartz',label:'Seiko Solar',note:'Light-powered quartz.'},
    // https://www.grand-seiko.com/uk-en/collections/movement/mechanical/9S65
    {brands:['Grand Seiko'],aliases:[/^9S65$/],expected:'automatic',label:'Grand Seiko 9S65',note:'Automatic winding.'},
    // https://www.hamiltonwatch.com/de-de/h70455533-khaki-field-auto.html
    // https://www.hamiltonwatch.com/en-us/h69439931-khaki-field-mechanical.html
    {brands:['Hamilton'],aliases:[/^H-?10$/],expected:'automatic',label:'Hamilton H-10',note:'Automatic winding.'},
    {brands:['Hamilton'],aliases:[/^H-?50$/],expected:'manual',label:'Hamilton H-50',note:'Manual winding.'},
    // https://www.citizenwatch-global.com/support/html/en/e168/e168.html
    {brands:['Citizen'],aliases:[/^E168$/],expected:'Solar quartz',label:'Citizen E168 Eco-Drive',note:'Light-powered quartz.'},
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

// Brand-scoped exact identifiers from the six-brand coverage audit.
const priorityCalibres = new Map([
 ['TUDOR',{automatic:['T600','T601','T603']}],
 ['ROLEX',{
  automatic:['1520','1570','2135','2235','2236','3035','3132','3185','3186','3255','4030','4161'],
  quartz:['5035','5055']
 }],
 ['OMEGA',{automatic:['3303','3313']}],
 ['BREITLING',{automatic:['B10','13','32'],manual:['B09'],quartz:['74','79']}],
 ['CARTIER',{automatic:['1904PSMC','049'],manual:['1917MC','430MC']}],
 ['TAGHEUER',{automatic:['7','1887','HEUER02','TH2000','TH3100']}]
]);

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
 const documented = Object.entries(priorityCalibres.get(brandKey)||{})
  .find(([,calibres])=>calibres.includes(observed));
 if(documented)kinds.add(documented[0]);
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
