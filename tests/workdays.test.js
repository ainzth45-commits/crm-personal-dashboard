// ทดสอบวันทำงานของรอบรายทีม (holidays.team_ids) — ดึงโค้ดช่วง WD-CALC-START/END จาก index.html มารันจริง
// รัน: node tests/workdays.test.js
const fs=require('fs'), path=require('path'), assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const m=html.match(/\/\* WD-CALC-START[^\n]*\*\/([\s\S]*?)\/\* WD-CALC-END \*\//);
assert(m,'ไม่พบช่วง WD-CALC ใน index.html');
const helpers=`const ymdOf=iso=>new Date(iso).toLocaleDateString('en-CA',{timeZone:'Asia/Bangkok'});
const addYMD=(ymd,n)=>{const d=new Date(ymd+'T00:00:00+07:00');d.setTime(d.getTime()+n*86400000);return d.toLocaleString('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'});};
const todayYMD=()=>'2026-11-30';`;
const mk=(rows)=>new Function(helpers+m[1]+`;HOLIDAYS=new Map(${JSON.stringify(rows)});return {expectedWorkDays,isHoliday,wdLabel};`)();
let n=0; const t=(name,fn)=>{ fn(); n++; console.log('✓',name); };
const OCT={start:'2026-09-26T00:00:00+07:00',end:'2026-10-26T00:00:00+07:00'};
const REAL=[['2026-10-13',null],['2026-10-12',[1,2,3]],['2026-10-23',[1,2,3]]];

t('รอบ ต.ค. 2026: ทีม 1–3 = 22 · ลำพูน (4) = 24',()=>{
  const {expectedWorkDays}=mk(REAL);
  for(const tm of [1,2,3]) assert.strictEqual(expectedWorkDays(OCT,tm),22,'ทีม '+tm);
  assert.strictEqual(expectedWorkDays(OCT,4),24);
});
t('ไม่มีวันหยุดรายทีม = แบบเดิม (ทุกทีม 24)',()=>{
  const {expectedWorkDays}=mk([['2026-10-13',null]]);
  for(const tm of [1,2,3,4]) assert.strictEqual(expectedWorkDays(OCT,tm),24);
});
t('isHoliday: null = ทุกทีม · array = เฉพาะทีมในลิสต์ · วันอื่น = false',()=>{
  const {isHoliday}=mk(REAL);
  assert.strictEqual(isHoliday('2026-10-13',4),true); assert.strictEqual(isHoliday('2026-10-12',1),true);
  assert.strictEqual(isHoliday('2026-10-12',4),false); assert.strictEqual(isHoliday('2026-10-14',1),false);
  assert.strictEqual(isHoliday('2026-10-12',undefined),false);
});
t('ป้าย: ค่าส่วนใหญ่ + ทีมที่ต่าง · เท่ากันหมด = ตัวเลขเดียว · ไม่มีทีม = ว่าง',()=>{
  const {wdLabel}=mk([]);
  assert.strictEqual(wdLabel({1:22,2:22,3:22,4:24},{4:'ลำพูน-OTHER-01'}),'22 วันทำงาน (ลำพูน-OTHER-01 24)');
  assert.strictEqual(wdLabel({1:24,2:24},{}),'24 วันทำงาน');
  assert.strictEqual(wdLabel({1:22,4:24},{}),'24 วันทำงาน (ทีม 1 22)');   // เสมอกัน → ค่ามากเป็นหลัก
  assert.strictEqual(wdLabel({},{}),'');
});
t('ไม่นับอนาคต: รอบที่ยังไม่จบ cap ที่วันนี้',()=>{
  const {expectedWorkDays}=new Function(helpers.replace("'2026-11-30'","'2026-10-14'")+m[1]+`;HOLIDAYS=new Map(${JSON.stringify(REAL)});return {expectedWorkDays};`)();
  // 26/9–14/10: จ–ส 16 วัน (อา 27/9 4/10 11/10) − 13/10 = 15 · ทีม 1 − 12/10 = 14
  assert.strictEqual(expectedWorkDays(OCT,4),15); assert.strictEqual(expectedWorkDays(OCT,1),14);
});
console.log(`\nผ่าน ${n} ข้อ`);
