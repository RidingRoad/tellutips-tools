import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCSV,jsonToCSV,escapeHTML,unescapeHTML,encodeUnicode,decodeUnicode,diffLines,dateDifference,addDays,convertUnit,regexMatches} from './extra-utils.js';
import {makeQR,qrSVG} from './qr-utils.js';
test('CSV preserves quoted newlines, double quotes, BOM, leading zeroes and dangerous keys',()=>{
 const rows=parseCSV('\uFEFFname,code,note\r\n小明,001,"line 1\nline 2, ""quoted"""\r\n');
 assert.deepEqual(rows,[{name:'小明',code:'001',note:'line 1\nline 2, "quoted"'}]);
 assert.deepEqual(parseCSV(jsonToCSV(JSON.stringify(rows),',',false)),rows);
 assert.equal(parseCSV('__proto__,constructor\nx,y')[0].__proto__,'x');
 assert.throws(()=>parseCSV('a,a\n1,2'));
 assert.throws(()=>parseCSV('a,b\n1'));
 assert.throws(()=>parseCSV('a\n"unclosed'));
 assert.throws(()=>parseCSV('a\n"closed"oops'));
 assert.deepEqual(parseCSV('a;b\n1;2',';'),[{a:'1',b:'2'}]);
});
test('JSON to CSV guards formulas, preserves zero/false, unions columns and validates arrays',()=>{
 assert.equal(jsonToCSV('[{"a":0,"b":false},{"a":"=1+1","c":"x"}]'),'a,b,c\r\n0,false,\r\n\'=1+1,,x');
 assert.equal(parseCSV(jsonToCSV('[{"n":"-1","x":null}]',',',false))[0].n,'-1');
 assert.throws(()=>jsonToCSV('{}'));assert.throws(()=>jsonToCSV('[]'));assert.throws(()=>jsonToCSV('[null]'));
});
test('HTML entities round-trip as plain text, decode only one layer and validate codepoints',()=>{
 const text='<img src="x" onerror=alert(1)> & \'👋';
 assert.equal(unescapeHTML(escapeHTML(text)),text);
 assert.equal(unescapeHTML('&amp;lt;'),'&lt;');assert.equal(unescapeHTML('&#x1f44b;'),'👋');
 assert.throws(()=>unescapeHTML('&#1114112;'));assert.throws(()=>unescapeHTML('&#xD800;'));
});
test('Unicode round trip handles surrogate pairs without executing input',()=>{
 const text='Hello 你好 👋\n\\n';assert.equal(decodeUnicode(encodeUnicode(text)),text);
 assert.equal(decodeUnicode('\\u{1f44b}'),'👋');assert.throws(()=>decodeUnicode('\\uZZZZ'));assert.throws(()=>decodeUnicode('\\u{110000}'));
});
test('line comparison reconstructs both original and new text',()=>{
 for(const [a,b] of [['a\nb\nc','a\nx\nc\nd'],['','x'],['x',''],['same','same'],['a\na\nb','a\nb\na'],['a\n','a']]){
  const rows=diffLines(a,b);
  assert.equal(rows.filter(r=>r.type!=='add').map(r=>r.text).join('\n'),a);
  assert.equal(rows.filter(r=>r.type!=='remove').map(r=>r.text).join('\n'),b);
 }
 assert.equal(diffLines('a\r\nb','a\nb').every(r=>r.type==='same'),true);
 assert.throws(()=>diffLines('x\n'.repeat(1001),''));
});
test('calendar operations handle leap years, DST, negative days and invalid dates',()=>{
 assert.equal(dateDifference('2024-02-28','2024-03-01'),2);
 assert.equal(dateDifference('2024-03-09','2024-03-11'),2);
 assert.equal(addDays('2024-03-01',-1),'2024-02-29');
 assert.throws(()=>addDays('2023-02-29',1));assert.throws(()=>addDays('9999-12-31',1));
 assert.throws(()=>dateDifference('2024-02-30','2024-03-01'));
});
test('unit conversions distinguish decimal/binary units and retain tiny values',()=>{
 assert.equal(convertUnit(1,'length','inch','cm'),2.54);
 assert.equal(convertUnit(1,'data','KiB','B'),1024);assert.equal(convertUnit(1,'data','KB','B'),1000);
 assert.equal(convertUnit(32,'temperature','F','C'),0);assert.equal(convertUnit(0,'temperature','C','K'),273.15);
 assert.equal(convertUnit(1e-16,'length','m','m'),1e-16);
 assert.throws(()=>convertUnit(-1,'temperature','K','C'));assert.throws(()=>convertUnit('','mass','g','kg'));
});
test('regex handles capture groups, zero-width Unicode matches and output caps',()=>{
 assert.deepEqual(regexMatches('(a)(b)?','g','a ab').matches,[{index:0,text:'a',groups:['a',null]},{index:2,text:'ab',groups:['a','b']}]);
 assert.equal(regexMatches('(?:)','gu','👋').matches.length,2);
 assert.equal(regexMatches('a','g','a'.repeat(1001)).truncated,true);
 assert.throws(()=>regexMatches('[','g','text'));assert.throws(()=>regexMatches('a','gg','text'));
});
test('QR encoder supports UTF-8 and SVG contains only module paths',()=>{
 const qr=makeQR('你好 TelluTips 👋');assert.ok(qr.getModuleCount()>=21);
 const svg=qrSVG(qr);assert.match(svg,/<svg/);assert.ok(!svg.includes('TelluTips'));assert.ok(!svg.includes('<script'));
 assert.throws(()=>makeQR(''));assert.throws(()=>makeQR('你'.repeat(401)));
});
