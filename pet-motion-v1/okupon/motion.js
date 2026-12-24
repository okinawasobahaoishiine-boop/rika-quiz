(function (G) {
'use strict';
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
class MotionController {
  constructor(book,{x=325,min=undefined,max=undefined}={}){
    this.book=book;this.x=x;this.hasBall=!!(book.KickR&&book.KickL);this.hasThink=!!book.Think;this.min=min??(this.hasBall?75:194);this.max=max??(this.hasBall?575:475);this.dir=1;this.lastSide=1;this.stance='stand';this.stride=book.WalkR.frames.reduce((t,f)=>t+f.dx,0);this.matX=325-(this.hasBall?3:1)*this.stride;this.deskX=325+(this.hasBall?3:1)*this.stride;
    this.ballDockL=325-2*this.stride;this.ballDockR=325+this.stride;this.ballRadius=book.KickR?.ballRadius||12;this.ballOffset=book.KickR?.ballOffset||42;
    this.ballLeftX=this.ballDockL+this.ballOffset;this.ballRightX=this.ballDockR-this.ballOffset;this.ballPark='L';this.ballX=this.ballLeftX;this.ballAngle=0;this.ballRoll=null;this.ballError=null;
    this.clip='IdleR';this.idx=0;this.elapsed=0;this.queue=[];this.pending=null;this.mode='idle';this.active=this.book[this.clip].frames[0];this.lastArrival=null;this.actionToken=0;this.seq=null;this.actionDone=false;this.frameCounter=0;
  }
  pose(){return {x:this.x,dir:this.dir,stance:this.stance,floorY:this.floorY(),ballX:this.ballX,ballAngle:this.ballAngle,ballPark:this.ballPark,ballRolling:!!this.ballRoll,frame:this.active,clip:this.clip,index:this.idx,mode:this.mode,phase:this.elapsed/this.active.ms,serial:this.frameCounter}}
  floorY(){if(!this.hasBall||this.clip.startsWith('Kick'))return 382;const d=Math.abs(this.x-this.ballX),u=clamp((74-d)/28,0,1);return 382-40*u*u*(3-2*u)}
  clipState(name){const c=this.book[name];if(!c)throw Error('未登録: '+name);return c;}
  nextClip(name){const c=this.clipState(name);this.clip=name;this.idx=0;this.active=c.frames[0];this.elapsed=0;this.frameCounter++;this.onFrame()}
  onFrame(){
    if(this.active.ballContact&&this.clip.startsWith('Kick')&&this.hasBall){
      const expected=this.x+this.dir*this.ballOffset;
      if(Math.abs(this.ballX-expected)>.02||this.ballRoll){this.ballError='球と足の位置ずれ';return}
      this.ballRoll={from:this.ballX,to:this.dir===1?this.ballRightX:this.ballLeftX,toPark:this.dir===1?'R':'L',elapsed:0};
    }
  }
  advanceBall(dt){
    if(!this.ballRoll)return;const q=this.ballRoll;q.elapsed+=dt;
    const u=clamp((q.elapsed-25)/280,0,1),x=q.from+(q.to-q.from)*(1-(1-u)*(1-u));
    this.ballAngle+=(x-this.ballX)/this.ballRadius;this.ballX=x;
    if(u===1){this.ballX=q.to;this.ballPark=q.toPark;this.ballRoll=null;}
  }
  request(goal,seq=null){
    if(!['walk','left','right','turn','stop','idle','sit','stand','rest','bed','mat','desk','study','ball','play','think'].includes(goal))return false;if(['desk','study'].includes(goal)&&!this.book.Study)return false;if(['ball','play'].includes(goal)&&!this.hasBall)return false;if(goal==='think'&&!this.hasThink)return false;
    this.pending={goal,seq};
    if(this.clip.startsWith('Idle'))this.startPending();
    return true;
  }
  suffix(dir=this.dir){return dir===1?'R':dir===-1?'L':'F'}
  idleName(){return this.stance==='seat'?'IdleSeat':'Idle'+this.suffix()}
  startPending(){
    const req=this.pending;this.pending=null;if(!req)return;
    this.actionDone=false;this.mode=req.goal;this.seq=req.seq;this.actionToken++;
    const goal=req.goal;
    if(goal==='stop'||goal==='idle'){this.finish();return}
    let dir=this.dir,stance=this.stance,route=[];
    const stand=()=>{if(stance==='seat'){route.push('SeatUp');stance='stand';dir=0}};
    const orient=target=>{
      if(dir===target)return;
      if(stance==='seat')stand();
      if(dir===target)return;
      route.push('Turn'+this.suffix(dir)+this.suffix(target));dir=target;
    };
    const travel=(target,n)=>{
      orient(target);const s=this.suffix(target);
      if(n>0)route.push('Start'+s,...Array(n).fill('Walk'+s),'Stop'+s)
    };
    const seat=()=>{
      if(stance==='seat')return;
      orient(0);route.push('SeatDown');stance='seat';
    };
    const block=()=>{this.lastArrival={goal,seq:this.seq,token:this.actionToken,blocked:true};this.actionDone=true;this.mode='idle';this.seq=null};
    if(goal==='sit'){seat()}
    else if(goal==='stand'){stand()}
    else if(['rest','bed','mat'].includes(goal)){
      const distance=this.matX-this.x,n=Math.round(Math.abs(distance)/this.stride);
      if(Math.abs(Math.abs(distance)-n*this.stride)>.005||n>(this.hasBall?6:3)){block();return}
      if(n){stand();travel(Math.sign(distance),n)}
      seat();
    }else if(['desk','study'].includes(goal)){
      const distance=this.deskX-this.x,n=Math.round(Math.abs(distance)/this.stride);
      if(Math.abs(Math.abs(distance)-n*this.stride)>.005||n>(this.hasBall?6:3)){block();return}
      if(n){stand();travel(Math.sign(distance),n)}
      seat();route.push('Study');
    }else if(goal==='ball'||goal==='play'){
      if(this.ballRoll){block();return}
      stand();const dock=this.ballPark==='L'?this.ballDockL:this.ballDockR,face=this.ballPark==='L'?1:-1;
      const distance=dock-this.x,n=Math.round(Math.abs(distance)/this.stride);
      if(Math.abs(Math.abs(distance)-n*this.stride)>.005||n>6){block();return}
      if(n)travel(Math.sign(distance),n);
      orient(face);route.push('Kick'+this.suffix(face));
    }else if(goal==='think'){
      stand();orient(0);route.push('Think');
    }else{
      stand();
      const target=goal==='turn'?(dir===0?-this.lastSide:-dir):goal==='left'?-1:goal==='right'?1:this.x>325?-1:1;
      const walk=goal!=='turn',s=this.suffix(target);
      if(!walk)orient(target);
      else{
        const d=['Start','Walk','Stop'].map(k=>this.book[k+s].frames.reduce((t,f)=>t+f.dx,0));
        const room=target===1?this.max-this.x:this.x-this.min;
        const n=Math.min(3,Math.max(0,Math.floor((room-d[0]-d[2])/Math.max(1,d[1]))));
        travel(target,n);
        if(goal==='walk'&&n){travel(-target,n)}
      }
    }
    this.queue=route;
    if(this.queue.length){this.nextClip(this.queue.shift());return}
    if(['sit','stand','rest','bed','mat'].includes(goal)){this.finish();return}
    block();
  }
  finish(){this.lastArrival={goal:this.mode,seq:this.seq,token:this.actionToken,x:this.x,stance:this.stance};this.actionDone=true;this.mode='idle';this.seq=null}
  transition(){
    const c=this.clipState(this.clip);
    if(this.idx<c.frames.length-1){this.idx++;this.active=c.frames[this.idx];this.elapsed=0;this.frameCounter++;this.onFrame();return}
    if(c.turnTo!==undefined){this.dir=c.turnTo;if(this.dir!==0)this.lastSide=this.dir}
    if(c.stanceTo)this.stance=c.stanceTo;
    if(this.pending){
      // Complete this stride; stop with the authored stop clip before changing direction.
      if(this.clip.startsWith('Walk')||this.clip.startsWith('Start')){
        this.queue=['Stop'+this.suffix()];
      }else if(this.clip.startsWith('Stop')||this.clip.startsWith('Turn')||this.clip.startsWith('Seat')||this.clip==='Study'||this.clip.startsWith('Kick')||this.clip==='Think'){
        this.queue=[];
      }
    }
    if(this.queue.length){this.nextClip(this.queue.shift());return}
    if(!this.clip.startsWith('Idle')){this.nextClip(this.idleName());if(!this.pending)this.finish();else this.startPending();return}
    if(this.pending){this.startPending();return}
    this.idx=0;this.elapsed=0;this.frameCounter++;
  }
  step(ms, force=false){
    if(!Number.isFinite(ms)||ms<0)return;
    const old=this.active;let remain=Math.max(0,old.ms-this.elapsed);
    const used=force?remain:Math.min(ms,remain);
    // Smooth root displacement, never skip to a later drawing.
    this.x=clamp(this.x+this.dir*old.dx*(used/old.ms),this.min,this.max);
    this.elapsed+=used;this.advanceBall(used);
    if(this.elapsed+1e-7>=old.ms){
      this.transition();
      // Carry overshoot into the fresh authored frame, but do not skip it.
      if(!force&&ms>used){const carry=Math.min(ms-used,this.active.ms*.90);this.x=clamp(this.x+this.dir*this.active.dx*carry/this.active.ms,this.min,this.max);this.elapsed=carry;this.advanceBall(carry);}
    }
  }
}
if(typeof module!=='undefined')module.exports={MotionController};else G.OkuMotion=MotionController;
})(globalThis);
