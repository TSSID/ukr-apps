'use strict';
const {probe}=require('./flm-link');
module.exports=class MonitorFLM {
 constructor(now=Date.now){this.now=now;this.stop();}
 stop(){this.enabled=false;this.epoch=(this.epoch||0)+1;}
 start(){this.stop();this.enabled=true;this.next=0;this.count=0;}
 async poll(diag,visible,display){
  if(!this.enabled||this.running||!visible()||this.now()<this.next)return;
  const id=this.epoch,active=()=>this.enabled&&this.epoch===id&&visible();
  this.running=true;
  try{
   if(!diag.available){display('Немає зв’язку з TASU',[]);return;}
   const rows=await probe(diag,active,()=>{});
   if(active())display('Перевірка №'+(++this.count),rows);
  }finally{this.running=false;if(id===this.epoch)this.next=this.now()+5000;}
 }
};
