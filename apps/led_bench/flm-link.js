'use strict';
const {replyTo}=require('./tasu');
const busy=e=>/TEMPORARILY_NOT_ACCEPTED|\bBUSY\b/i.test(String(e.message||e));
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Each physical call has its own listener, timer and response filter.
// Only explicitly rejected reads qualify. Never replay a timeout or a write.
async function read(diag,address,data,check,record,wait=sleep){
 const request=()=>diag.physical(address,0x22,data,800,replyTo(0x22,data),
  {maxRetries:0,callTimeoutMs:1000,hardTimeoutMs:1800,pendingTimeoutMs:1000});
 check();
 try{return await request()}catch(e){
  if(!busy(e))throw e;
  record.retryReason=String(e.message||e);
  await wait(300);
  check();
  record.retries=1;
  return request();
 }
}
async function probe(diag,active,progress,wait=sleep,now=Date.now){
 const results=[];
 for(const address of [0x43,0x44]){
  if(!active())break;
  const item={side:address===0x43?'Л':'П',address},start=now();
  const check=()=>{if(!active())throw Error('cancelled');if(!diag.available)throw Error('offline')};
  try{
   const u=await read(diag,address,[0xf1,0x50],check,item,wait);
   item.ms=Math.max(0,now()-start);
   item.result=!u?'тайм-аут':u[0]===0x7f?'відмова FLM':u.length===6&&replyTo(0x22,[0xf1,0x50])(u)?item.ms+' мс':'хибна відповідь';
  }catch(e){
   if(!active())break;
   item.error=String(e.message||e);
   item.result=busy(e)?'канал зайнятий':!diag.available?'немає TASU':'помилка зв’язку';
  }
  if(!active())break;
  results.push(item);progress(results.slice());
  if(!diag.available)break;
 }
 return results;
}
function describe(error,trace){
 const rec=trace.find(r=>r.error&&busy(r.error));
 if(!rec||!busy(error))return error;
 const step=rec.tx.startsWith('22')?'читання':rec.tx.startsWith('10')?'сеанс':rec.tx.startsWith('3102')?'зупинка':'керування';
 return 'Канал зайнятий · '+(rec.side==='left'?'ліва':'права')+' фара · '+step;
}
module.exports={read,probe,describe};
