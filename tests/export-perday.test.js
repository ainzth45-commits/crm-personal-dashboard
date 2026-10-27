// ทดสอบค่า /วัน ใน Export (รอบเดือน = ลอจิก incentive · โหมดอื่น = เดิม) — ดึงช่วง EXP-CALC และ INC-CALC จาก index.html
// รัน: node tests/export-perday.test.js
const fs=require('fs'), path=require('path'), assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ex=html.match(/\/\* EXP-CALC-START[^\n]*\*\/([\s\S]*?)\/\* EXP-CALC-END \*\//), inc=html.match(/\/\* INC-CALC-START[^\n]*\*\/([\s\S]*?)\/\* INC-CALC-END \*\//);
assert(ex&&inc,'ไม่พบช่วง EXP-CALC / INC-CALC');
const mk=mode=>new Function(`let curRange=${JSON.stringify(mode)};const TARGETS_VIEW={},RETURNS_VIEW={},LEAVE_VIEW={};`+ex[1]+inc[1]+';return {EXPORT_METRICS,incCalc};')();
const g=(M,k,a)=>M.find(m=>m.key===k).g(a);
let n=0; const t=(name,fn)=>{ fn(); n++; console.log('✓',name); };
// คนตัวอย่าง: มาทำ 20 วันทำงาน + มาวันอาทิตย์/วันหยุด 2 วัน (days=22) · ลา 2 วัน (ไม่มีสาย)
const A={id:'C999',days:22,talk:22*6000,calls:22*150,answered:22*60, workDays:20,workTalk:20*6300,workCalls:20*155,workAns:20*62};

t('รอบเดือน: /วัน ÷ วันทำงาน (work_*) — ตรงกับ incCalc ทุกตัว',()=>{
  const {EXPORT_METRICS:M,incCalc}=mk('cycle');
  const c=incCalc({sales:0,workDays:A.workDays,workAns:A.workAns,workTalk:A.workTalk});
  assert.strictEqual(g(M,'talkday',A),c.talkPD); assert.strictEqual(g(M,'ansday',A),c.ansPD);
  assert.strictEqual(g(M,'talkday',A),6300); assert.strictEqual(g(M,'ansday',A),62); assert.strictEqual(g(M,'callday',A),155);
});
t('โหมดอื่น (หลายวัน/กำหนดเอง): คงแบบเดิม ÷ วันที่มีสายทั้งหมด',()=>{
  const {EXPORT_METRICS:M}=mk('custom');
  assert.strictEqual(g(M,'talkday',A),6000); assert.strictEqual(g(M,'ansday',A),60); assert.strictEqual(g(M,'callday',A),150);
});
t('วันทำงาน 0 → 0 (ไม่หารศูนย์)',()=>{
  const {EXPORT_METRICS:M}=mk('cycle'); const Z={...A,workDays:0,workTalk:0,workCalls:0,workAns:0};
  for(const k of ['talkday','callday','ansday']) assert.strictEqual(g(M,k,Z),0);
});
console.log(`\nผ่าน ${n} ข้อ`);
