(function(G){
'use strict'
class AutoDirector{
 constructor(controller,random=Math.random){this.m=controller;this.random=random;this.enabled=false;this.wait=0;this.recent=[];this.busy=false;this.last=null;this.choices=[]}
 delay(goal){return goal==='rest'?6000+this.random()*4000:3500+this.random()*4500}
 setEnabled(v){this.enabled=!!v;this.wait=1500+this.random()*1300;this.busy=this.m.mode!=='idle';return this.enabled}
 actions(){const a=['walk','rest'];if(this.m.book.Study)a.push('study');if(this.m.hasBall)a.push('ball');if(this.m.hasThink)a.push('think');return a}
 eligible(){
  const m=this.m;let a=this.actions();
  // A settled character does not immediately repeat the same furniture task.
  a=a.filter(g=>g!=='rest'||m.stance!=='seat'||Math.abs(m.x-m.matX)>.01);
  a=a.filter(g=>g!=='study'||m.stance!=='seat'||Math.abs(m.x-m.deskX)>.01);
  const fresh=a.filter(g=>!this.recent.includes(g));if(fresh.length)return fresh;
  const other=a.filter(g=>g!==this.last);return other.length?other:a;
 }
 note(g){this.last=g;this.recent=[g,...this.recent.filter(q=>q!==g)].slice(0,2);this.wait=this.delay(g);this.busy=this.m.mode!=='idle'}
 manual(goal){
  if(goal==='stop'||goal==='idle'){this.setEnabled(false);return}
  const key=goal==='bed'||goal==='mat'?'rest':goal==='desk'?'study':goal==='play'?'ball':goal;
  if(this.actions().includes(key))this.note(key);else{this.wait=this.delay(null);this.busy=this.m.mode!=='idle'}
 }
 tick(ms){
  if(!this.enabled||!Number.isFinite(ms)||ms<=0)return null;
  const m=this.m;
  if(m.mode!=='idle'||m.pending||m.queue.length||m.ballRoll){this.busy=true;return null}
  if(this.busy){this.busy=false;this.wait=this.delay(this.last);return null}
  this.wait-=ms;if(this.wait>0)return null;
  const a=this.eligible();if(!a.length){this.wait=this.delay(null);return null}
  const weights={walk:3,rest:2,study:2,ball:2,think:2};let n=this.random()*a.reduce((v,k)=>v+weights[k],0),g=a[0];
  for(const k of a){n-=weights[k];if(n<=0){g=k;break}}
  if(!m.request(g)){this.wait=this.delay(null);return null}
  this.note(g);this.choices.push(g);if(this.choices.length>1000)this.choices.shift();return g;
 }
}
if(typeof module!=='undefined')module.exports={AutoDirector};else G.OkuAuto=AutoDirector;
})(globalThis);
