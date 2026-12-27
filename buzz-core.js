(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RikaBuzz=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
"use strict";
const STEP_MS=85;
const gradeList=['中1','中2','中3'],fieldList=['生物','化学','物理','地学'],levelList=['A','B'];
function catalog(data){const seen=new Set();return data.filter(q=>gradeList.includes(q.grade)&&fieldList.includes(q.field)&&levelList.includes(q.level)).map(q=>{
 const id=[q.grade,q.field,q.level,q.no].join('|');if(seen.has(id))throw Error('問題番号が重複');seen.add(id);
 if(typeof q.question!=='string'||!q.question.trim()||typeof q.answer!=='string'||!Array.isArray(q.wrongs)||q.wrongs.length!==3||new Set([q.answer,...q.wrongs]).size!==4||[q.answer,...q.wrongs].some(x=>typeof x!=='string'||!x.trim()))throw Error('四択の問題形式を確認してください');
 return {id,grade:q.grade,field:q.field,level:q.level,no:q.no,question:q.question,answer:q.answer,wrongs:[...q.wrongs]};
});}
function select(qs,filter){return qs.filter(q=>(filter.grade==='全学年'||q.grade===filter.grade)&&(filter.field==='全分野'||q.field===filter.field)&&(filter.level==='両方'||q.level===filter.level));}
function shuffle(xs,random=Math.random){let list=xs.slice();for(let i=list.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
function createAuthority({roomId,players,questions,clock=Date.now,random=Math.random,stepMs=STEP_MS}){
 if(!roomId||!Array.isArray(players)||!players.length||new Set(players).size!==players.length||!Array.isArray(questions)||!questions.length||!(stepMs>0))throw Error('invalid room');
 const allowed=new Set(players),results=new Map();let round=null,index=-1,seq=0,phase='idle',lastServerAt=-Infinity;
 function now(){const n=Number(clock());if(!Number.isFinite(n))throw Error('invalid clock');lastServerAt=Math.max(lastServerAt,n);return lastServerAt;}
 function prefix(at){if(!round)return '';const n=Math.max(0,Math.min(round.chars.length,1+Math.floor((at-round.startAt)/stepMs)));return round.chars.slice(0,n).join('');}
 function state(player){if(!allowed.has(player))return {ok:false,reason:'unknown-player'};const at=now(),text=phase==='reading'?prefix(at):round?.frozen||'';
  return {ok:true,roomId,roundId:round?.id||null,questionId:round?.q.id||null,round:index+1,total:questions.length,seq,phase,serverAt:at,startAt:round?.startAt??null,text,fullyShown:!!round&&text===round.q.question,winner:round?.winner||null,choices:phase==='buzzed'&&round.winner===player?round.choices.map((x,i)=>({id:String(i),text:x})):[],feedback:phase==='answered'?{correct:round.correct,answer:round.q.answer,selected:round.selected,question:round.q.question}:null};
 }
 function response(player,ok,reason){return {ok,reason:reason||null,state:state(player)};}
 function begin(at){index++;if(index>=questions.length){phase='finished';round=null;seq++;return;}const q=questions[index];
  round={id:roomId+':'+(index+1),q,chars:Array.from(q.question),choices:shuffle([q.answer,...q.wrongs],random),startAt:at,frozen:'',winner:null,selected:null,correct:null};phase='reading';seq++;
 }
 // dispatch is the authority boundary. player identity must be supplied by a trusted
 // transport, never trusted from payload. Client timestamps are not used for first-arrival.
 function dispatch(player,command){if(!allowed.has(player)){return {ok:false,reason:'unknown-player'};}
  if(!command||command.roomId!==roomId||typeof command.requestId!=='string'||!command.requestId)return response(player,false,'invalid-command');
  const rk=player+'|'+command.requestId;
  if(results.has(rk)){const old=results.get(rk);return response(player,old.ok,old.reason);}
  const at=now();let ok=false,reason='bad-phase';
  if(command.type==='start'&&phase==='idle'&&player===players[0]){begin(at);ok=true;}
  else if(command.roundId!==round?.id){reason='stale-round';}
  else if(command.type==='buzz'&&phase==='reading'){round.frozen=prefix(at);round.winner=player;phase='buzzed';seq++;ok=true;}
  else if(command.type==='buzz'&&phase==='buzzed'){reason='already-buzzed';}
  else if(command.type==='answer'&&phase==='buzzed'&&round.winner===player){
    const idx=Number(command.choiceId);if(!/^[0-3]$/.test(String(command.choiceId))||!Number.isInteger(idx)||!round.choices[idx])reason='bad-choice';
    else{round.selected=round.choices[idx];round.correct=round.selected===round.q.answer;phase='answered';seq++;ok=true;}
  }
  else if(command.type==='next'&&phase==='answered'&&player===players[0]){begin(at);ok=true;}
  else if(command.type==='stop'&&player===players[0]&&phase!=='finished'&&phase!=='idle'){phase='finished';round=null;seq++;ok=true;}
  if(ok)reason=null;
  results.set(rk,{ok,reason});return response(player,ok,reason);
 }
 function ping(clientAt){return {clientAt,serverAt:now()};}
 return {state,dispatch,ping};
}
function clockOffset(sentAt,receivedAt,serverAt){return serverAt-(sentAt+receivedAt)/2;}
return {STEP_MS,gradeList,fieldList,levelList,catalog,select,shuffle,createAuthority,clockOffset};
});
