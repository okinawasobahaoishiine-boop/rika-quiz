const Nest=(()=>{
const roles={cat:'curl',dog:'side',dragon:'flyKey',shisa:'bowKey',robot:'waveKey',deforme:'teachKey'}
const names={cat:'白猫',dog:'犬',dragon:'ドラゴン',shisa:'シーサー',robot:'ロボ',deforme:'オクポン'}
const keys={curl:'丸まる',side:'横向き',flyKey:'翼を広げる',bowKey:'おじぎ',waveKey:'手を振る',teachKey:'教える',front:'正面',quarter:'斜め',stand:'立つ'}
const path=(id,k)=>'preview/family/'+(id==='deforme'?'okupon':id)+'/'+k+(k==='walk'?'.webp':'.png')
const cache=new Map()
function load(f){
 if(!cache.has(f)){const im=new Image();im.src=f;cache.set(f,im.decode().then(()=>im));if(cache.size>16)cache.delete(cache.keys().next().value)}
 return cache.get(f)
}
const z=stage=>.74+.065*stage
function draw(c,img,id,k,stage,x,y,dir,parts,outfit,frame=0){
 c.save();c.translate(x,y);c.scale(dir*z(stage),z(stage));c.translate(-175,-222)
 Tailor.render(c,img,{id,stage,parts,outfit},k,frame/58)
 c.restore()
}
async function still(canvas,id,stage,k,parts,outfit){
 const token=canvas._key=(canvas._key||0)+1,img=await load(path(id,k))
 if(token!==canvas._key)return
 const ctx=canvas.getContext('2d');ctx.setTransform(canvas.width/350,0,0,canvas.height/255,0,0);ctx.clearRect(0,0,350,255)
 draw(ctx,img,id,k,stage,175,222,1,parts,outfit)
}
return {roles,names,keys,path,load,z,draw,still}
})()



const Tailor=(()=>{
const pi=Math.PI,TAU=pi*2,s=Math.sin,co=Math.cos,clamp=t=>Math.max(0,Math.min(1,t)),smooth=u=>clamp(u)**2*(3-2*clamp(u))
const work=document.createElement('canvas');work.width=350;work.height=255
const c=work.getContext('2d')
const sets={suit:{top:'sea',pants:'denim',shoes:'tan',accessory:'medal'},hoodie:{top:'rose',pants:'sand',shoes:'navy'},science:{top:'white',glasses:'round',pants:'denim'},shisa:{accessory:'medal',top:'red'},gyaru:{top:'black',pants:'denim',glasses:'sun',shoes:'navy'}}
const vivid={sea:['#0c4352','#33999e','#146371'],white:['#8fa6ac','#fffdf1','#d0e2e3'],black:['#242035','#686077','#373146'],red:['#862d20','#e08343','#bc4022'],rose:['#80213e','#f48587','#bf3d58'],sand:['#855634','#e8bf82','#b8814b'],denim:['#1a334c','#597d9c','#294969'],tan:['#693917','#cb8647','#874620'],navy:['#16263e','#63779b','#2e4565']}
let p,o,id,age,im,phase,mode
function at(x,y,a,draw,z=1,h=z){c.save();c.translate(x,y);c.rotate(a);c.scale(z,h);draw();c.restore()}
function path(d,fill,ink='#493741',w=1.35){const a=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(a)}if(ink){c.lineWidth=w;c.strokeStyle=ink;c.stroke(a)}}
function dot(x,y,r,h,f,b,w=1){c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fillStyle=f;c.fill();if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke()}}
function fabric(key,r=26){let g=c.createLinearGradient(-r,0,r,4),a=vivid[key]||vivid.sea;[0,.39,.76,1].forEach((n,i)=>g.addColorStop(n,a[[0,1,2,0][i]]));return g}
function cut(d,source=im){c.save();c.clip(new Path2D(d));c.drawImage(source,0,0,350,255);c.restore()}
function pivot(x,y,dx,dy,a,draw){at(x+dx,y+dy,a,()=>{c.translate(-x,-y);draw()})}
const line=(d,w=1.45)=>path(d,null,'#ffe3af',w)
function shoe(x,y,z=1,a=0,flip=1){
 if(!p.shoes)return
 at(x,y,a,()=>{path('M-13 -8Q-7 -13 5 -10L9 -5Q18 -4 17 6Q11 10 -14 8Q-17 3 -13 -8Z',fabric(p.shoes,15))
 path('M-15 4Q4 7 17 3L17 7Q13 11 -14 9Z','#eed6b1','#4e3933',1.2)
 line('M-1 -6L6 -7M2 -3L9 -4M-11 -6L-12 1')},z*flip,z)
}
function lenses(x,y,spread=0,r=13,a=0){

 const baby=(4-age)/4
 if(baby&&mode!=='Curl'&&mode!=='curl'){
 c.save();c.globalCompositeOperation='source-atop'
 for(const j of spread?[-1,1]:[-1]){
 let xx=x+j*(spread+9),yy=y+(id==='deforme'?10:14)
 let g=c.createRadialGradient(xx,yy,0,xx,yy,12)
 g.addColorStop(0,'rgba(249,129,122,'+(.47*baby)+')');g.addColorStop(1,'rgba(255,156,135,0)')
 dot(xx,yy,12,8,g)
 }
 if(id==='robot'){for(const j of spread?[-1,1]:[0])dot(x+spread*j,y,5,8,['#6df5e8','#68d8ff','#abe3a5','#ffe88a'][age])}
 c.restore()
 }
 if(!p.glasses)return
 at(x,y,a,()=>{
 let tint=p.glasses==='sun'?'#302737e6':'#92ceed24'
 if(spread)path('M-'+spread+' 0 Q0 -7 '+spread+' 0',null,'#1b3440',3)
 else path('M-11 -1L-31 -5',null,'#523a36',2)
 for(let j of spread?[-1,1]:[0]){let X=j*spread,R=j===1&&spread<13?r*.75:r
 dot(X,0,R,r,tint,'#203545',3);dot(X,0,R-1,r-1,'#ffffff08','#dfc081',1)
 at(X,0,0,()=>line('M-7 -3Q-6 -7 -2 -7',1.7))}
 })
}
function collar(x,y,w,a=0,side=false){
 if(!p.accessory)return
 at(x,y,a,()=>{
 let scarf=p.accessory==='scarf'
 path('M-25 -6Q-3 3 25 -6L22 3Q0 13 -25 3Z',scarf?fabric('rose'):'#775841')
 if(scarf)path('M-13 1Q-21 12 -35 11L-28 16L-32 22Q-14 18 -8 4Z','#be3648')
 else {let u=side?16:0;dot(u,10,8,8,'#c88636','#553e25');dot(u,10,5.4,5.4,'#ffde84','#fff3b8');dot(u-2,8,2,2,'#fffbdb')}
 },w/50,1)
}
function jacket(x,y,w,h,a=0,side=false){
 if(!p.top)return
 at(x,y,a,()=>{
 const hood=p.top==='rose'
 path('M-23 1C-39 0 -45 9 -46 24L-34 30L-31 54Q-3 64 32 54L35 30L46 25Q42 5 23 1Q0 15 -23 1Z',fabric(p.top,43))
 line('M-44 20L-33 25M33 25L44 21M-30 49Q0 56 31 49')
 if(hood){path('M-34 0Q0 15 34 0Q37 24 0 16Q-36 24 -34 0Z',fabric('rose',35));line('M-4 15L-7 29M5 15L8 27');path('M-12 33H12L20 45H-20Z',fabric('rose'))}
 else {path('M-25 1L-14 19L0 11L15 19L24 1Q0 14 -25 1Z','#fff0cb');line('M0 14V55');for(let j=0;j<3;j++)dot(4,22+10*j,2,2,'#ffdc87','#875833')}
 path('M10 23H24V32Q17 39 10 32Z',fabric(p.top));line('M11 25H23')
 },w/90,h/58)
}
function shorts(x,y,w,h,a=0){
 if(!p.pants)return
 at(x,y,a,()=>{path('M-31 -4Q0 -10 31 -4L39 19Q23 25 4 20L0 13L-4 20Q-25 24 -39 18Z',fabric(p.pants,39))
 line('M-36 14L-8 17M8 16L36 15M-31 -1Q0 4 32 -1M20 0Q20 9 34 9',1.2)},w/78,h/25)
}
function coat(hip,chest,yoff=0,thick=1){
 let [x,y]=hip,[u,v]=chest,len=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x)
 at(x,y+yoff,a,()=>{
 if(p.pants)at(0,1,0,()=>{path('M-21 -21Q-1 -32 27 -27L28 16L11 38Q-14 38 -26 26Z',fabric(p.pants,28))
 line('M-21 22Q-8 32 12 32M-11 -16L11 -18L11 -4Q-2 4 -10 -4Z')})
 if(p.top)at(48,0,0,()=>{
 path('M-36 -31Q7 -37 29 -32L53 -27Q72 -12 63 13L49 35Q26 40 9 31L6 24L-34 22Q-39 -4 -36 -31Z',fabric(p.top,52))
 line('M-30 -29Q-34 -7 -28 21M14 27Q24 33 47 28M-34 16L4 17')
 path('M-15 -12L7 -13V1Q-4 10 -15 1Z',fabric(p.top));line('M-14 -9L5 -10')
 if(p.top==='rose')path('M-5 -32Q15 -52 48 -32Q25 -13 -5 -32',fabric(p.top))
 else path('M27 -32L33 -12L47 -27Z','#ffedc9')
 })
 },len/83,thick)
 if(!['shisa','dragon'].includes(id)||mode!=='walk'&&mode!=='stand')collar(u+8,v-18,51,a+.55,true)
}
function insignia(x,y,z=1){
 // A species emblem grows from an enamel seed to a pair of leaves and a star.
 if(age===4)return
 const color=['#f6a596','#7ac5ad','#60b8e6','#a99ee8'][age]
 at(x,y,0,()=>{if(age>0)path('M0 1Q-15 1 -13 -9Q-1 -10 0 1Z',color,'#685441')
 if(age>1)path('M0 1Q2 -12 12 -10Q13 2 0 1Z',color,'#685441')
 if(age>2)path('M0 -16L3 -11L8 -10L4 -6L5 0L0 -3L-5 0L-4 -6L-8 -10L-3 -11Z','#ffde79','#836434')
 dot(0,1,6,6,color,'#845433');dot(-1,0,2.6,2.6,'#fffbd9')
 },z)
}
const faces={
 cat:[193,106,15,192,140,84,55,191,212,21],dog:[188,92,15,188,126,86,62,188,212,23],
 dragon:[195,94,19,195,128,85,64,196,212,23],shisa:[186,104,16,185,146,81,48,186,213,22],
 robot:[192,122,14,192,149,61,33,192,202,41],deforme:[192,90,14,191,133,84,44,193,211,19]}
const quarters={cat:[238,105,11,212,140,78,56,222,212,16],dog:[204,94,12,186,125,77,65,207,212,18],dragon:[206,95,14,194,133,77,58,205,212,19],shisa:[210,106,13,190,148,73,47,198,212,17],robot:[189,119,11,182,146,61,35,200,203,32],deforme:[195,91,12,184,132,82,46,202,210,19]}
function seated(q,dx=0,dy=0,hand=false){
 const [ex,ey,g,x,y,w,h,fx,fy,span]=q
 shorts(x-2,y+h-5,w*.91,id==='deforme'?37:24);jacket(x+dx*.5,y+dy*.5,w,h)
 collar(x+dx*.5,y+dy*.5,Math.min(59,w*.74));insignia(x-16,y+11,.7)
 for(let side of [-1,1])shoe(fx+span*side,fy,id==='robot'?1.13:1,side*(id==='robot'?-.34:.04),side)
 lenses(ex+dx,ey+dy,g,g?Math.min(13,g-1):11)
 if(hand&&p.top){if(id==='deforme')cut('M149 174Q153 158 167 167L183 190L152 192ZM208 188L217 162Q242 153 232 182Z')
 if(id==='robot')cut('M149 170L163 159L187 192L169 197ZM198 188L216 161L233 176L213 198Z')}
}
function finish(ctx,neck=134,center=192){
 // Stage proportions: a full, rigid head above a shorter juvenile torso. Feet stay on the same floor.
 const g=[.162,.112,.067,.031,0][age]
 if(!g){ctx.drawImage(work,0,0);return}
 c.save()
 c.globalCompositeOperation='source-atop'
 const colors={cat:['#ffd9b6','#ffecd7','#cddfff','#d9d7ff'],dog:['#fff1b6','#ffd686','#cb743e','#e08643'],dragon:['#a9eaff','#a1fbe1','#49d1b2','#3c76ac'],shisa:['#ffea96','#ffbe54','#ff9354','#c64218'],robot:['#90f5ef','#88c6f5','#90d8b6','#e2bc60'],deforme:['#866043','#674636','#291929','#332436']}
 let tint=c.createLinearGradient(0,neck-92,0,neck+5)
 tint.addColorStop(0,colors[id][age]+['9a','82','63','4a'][age]);tint.addColorStop(1,colors[id][age]+'00')
 c.fillStyle=tint;c.fillRect(0,0,350,neck+5)
 c.restore()
 const y0=Math.round(neck-5),y1=y0+32
 function band(y,h,u){let r=1+g*u;ctx.drawImage(work,0,y,350,h,center*(1-r),y,350*r,h)}
 band(0,y0,1);for(let y=y0;y<y1;y+=2)band(y,2,1-smooth((y-y0)/32))
 band(y1,255-y1,0)
}
function begin(opts,source,k,t){
 o=opts;id=o.id;age=o.stage;im=source;mode=k;phase=t;p=o.parts||sets[o.outfit]||{}
 c.clearRect(0,0,350,255);c.lineJoin=c.lineCap='round'
}



function walkingAnimal(e,h,b,feet,r=1){
 coat(h,b,0,r)
 insignia(b[0]+11,b[1]-5,.7)
 for(let j=0;j<feet.length;j++){let [x,y]=feet[j];shoe(x,y,j<2?.81:.94)}
 lenses(...e,0,11)
}
const angles={turn15:[203,106,14,197,140,84,55,199,212,21],turn30:[223,106,13,207,140,81,56,212,212,19],turn60:[246,102,8,213,140,77,57,224,212,14],turn75:[238,101,0,210,140,77,55,217,212,14]}
function sidePose(k,dx=0,dy=0){
 if(k==='front')seated(faces[id],dx,dy,id==='robot'||id==='deforme')
 else if(k==='quarter'||angles[k])seated(angles[k]||quarters[id],dx,dy)
 else if(k==='side'||k==='rise'){
 let dog=id==='dog',rise=k==='rise',x=dog?190:rise?207:221,y=dog?126:138
 shorts(x-27,184,68,32);jacket(x+dx/2,y,72,59,-.0);collar(x,y,51,.26,true);insignia(x-12,y+10,.8)
 if(rise){shoe(164,211);shoe(228,208,.84);shoe(209,211)}
 else {shoe(x+22,212,.93);shoe(x+3,212,.95)}
 if(rise)lenses(249,105,9,10)
 else lenses((dog?214:257)+dx,(dog?89:98)+dy,0,11)
 }else if(k==='stand'&&id==='cat')walkingAnimal([281,96],[133,146],[218,142],[[162,211],[202,211],[110,212],[251,212]])
 else if(k==='stand'&&id==='dog')walkingAnimal([270,85],[138,146],[220,146],[[160,211],[201,211],[117,212],[242,212]])
 else if(k==='curl'||k==='tuck'){
 // Paws and lower clothing are hidden behind the tail.
 if(p.top||p.pants)at(172,152,.23,()=>{
 if(p.pants)path('M-41 18Q-44 -19 1 -37L15 -9Q-19 -3 -21 28Z',fabric(p.pants))
 if(p.top)path('M-18 -26Q-1 -43 31 -41L17 -9Q6 -6 -5 11Z',fabric(p.top))
 line('M-12 -24L-2 0')})
 collar(187,152,33,1.15);insignia(177,141,.59)
 if(k==='curl')lenses(204,181,13,10,-.27)
 else lenses(233,168,14,11,-.3)
 }else{
 const up=k==='crouch',end=k==='sleep'
 shorts(152,176,61,26);jacket(189,up?145:152,67,up?51:45,-.15);collar(206,154,38,.9,true);insignia(178,166,.65)
 shoe(173,208,.85);shoe(up?232:229,208,.85)
 if(up){shoe(251,206,.8);lenses(251,124,10,10,-.24)}
 else lenses(end?246:257,end?180:171,13,11,.31)
 }
}
function cat(ctx,opts,atlas,sx,sy,m,n){
 begin(opts,atlas,m.name,0)
 c.drawImage(im,sx,sy,m.w,m.h,0,0,350,255)
 const q=Joints[mode]?.[n],t=TAU*n/m.frames
 if(q)walkingAnimal(q[0],q[1],q[2],[q[4],q[6],q[8],q[10]])
 else{
 let k=({FrontIdle:'front',FrontPraise:'front',frontFlip:'front',Sleep:'sleep',Curl:'curl',Sit:'side'})[mode]
 const turns={frontSide:['front','turn15','turn30','quarter','turn60','turn75','side'],sitIdle:['side','rise','stand','idle'],sitSleep:['side','crouch','settle','sleep'],sleepCurl:['sleep','settle','tuck','curl']}
 const rev={sideFront:'frontSide',idleSit:'sitIdle',sleepSit:'sitSleep',curlSleep:'sleepCurl'}[mode]
 if(!k){const a=turns[rev||mode];if(a)k=a[Math.round((rev?1-n/(m.frames-1):n/(m.frames-1))*(a.length-1))]}
 if(k==='idle'){const u=Joints.Idle[0];walkingAnimal(u[0],u[1],u[2],[u[4],u[6],u[8],u[10]])}
 else sidePose(k||'front',(mode==='FrontPraise'?4:3)*s(t),.9*s(2*t))
 }
 finish(ctx,q?121:136,q?q[0][0]:192)
}
function rest(k,t,amount=1){
 const a=k==='front'?faces[id]:quarters[id],y=a[4]-6
 const v=t*TAU/3.67,b=s(v)*1.8*amount,dx=1.9*s(v*.65)*amount
 // Move the head and upper chest together, with the contact row fixed.
 c.drawImage(im,0,0,350,y,dx,b,350,y)
 for(let j=y;j<y+36;j+=3){let u=smooth(1-(j-y)/36),v=smooth(1-(j+3-y)/36)
 c.drawImage(im,0,j,350,3,dx*u,j+b*u,350,3+b*(v-u)+.22)}
 c.drawImage(im,0,y+36,350,255-y-36,0,y+36,350,255-y-36)
 if(k==='front'){
 let blink=(t+({robot:.2,dragon:1.9,dog:.7,shisa:1.45,deforme:1.2})[id])%4.28
 if(blink<.146){
 for(let side of [-1,1]){
 const [ex,ey,g]=faces[id]
 const w=id==='deforme'?7:10
 at(ex+side*g+dx,ey+b,0,()=>{
 const colors={dog:'#e8ad6f',shisa:'#ed944b',dragon:'#99c8ba',deforme:'#f9be8c',robot:'#423132'}
 dot(0,0,w,id==='deforme'?4:9,colors[id])
 path('M-'+(w-2)+' 0Q0 5 '+(w-2)+' 0',null,id==='robot'?'#fff388':'#452c26',2)
 })}}
 }
 sidePose(k,dx,b)
 if(id==='robot'){
 c.save();c.globalAlpha=.24+.23*s(3*t);c.shadowColor='#ffda62';c.shadowBlur=14
 dot((k==='front'?197:182)+dx,(k==='front'?73:72)+b,8,8,'#fffb94');c.restore()
 }
}
function gait(t,shift,stride,lift,duty=.59){
 let f=(t+shift)%1,u=clamp((f-duty)/(1-duty))
 return [stride*(duty/2-f+u*u*u*(10+u*(6*u-15))),-lift*s(pi*u)**2,u]
}
function sample(key,t){
 const arr=Joints[key],i=(t%1)*arr.length,a=arr[Math.floor(i)],b=arr[(Math.floor(i)+1)%arr.length]
 return a.map((v,j)=>v.map((x,l)=>x+(b[j][l]-x)*(i%1)))
}
const cycle={dog:[58,61],dragon:[82,65],shisa:[56,53],deforme:[64,82],robot:[72,73]}
function limb(ax,ay,bx,by,x,y,u,v,draw){
 const len=Math.hypot(bx-ax,by-ay)
 at(x,y,Math.atan2(v-y,u-x)-Math.atan2(by-ay,bx-ax),()=>{c.translate(-ax,-ay);draw()},1,Math.hypot(v-y,u-x)/len)
}
function biped(t,amplitude){
 const bot=id==='robot',key='human-locomotionWalk',f=sample(key,t),w=t*TAU,m=amplitude
 const bodyX=(bot?.7:1.6)*s(w)*m,dy=(bot?2.5:3.15)*co(2*w-.46)*m
 const S=cycle[id][1],baseX=192+bodyX
 function leg(far){
 const [x,y,u]=gait(t,far?.5:0,S,bot?12:10,bot?.62:.58),h=(bot?153:151)+dy
 const a=baseX+(far?-3:3),b=192+x*m+(far?-3:1),floor=(far?219:222)+y*m
 const kx=(a+b)*.5+(4+11*s(pi*u)**2)*m,ky=(h+floor-12)*.5-2*m,ankle=floor-(bot?21:14)
 c.save();if(far)c.filter='brightness(74%) saturate(86%)'
 limb(192,149,192,184,a,h,kx,ky,()=>{
 if(bot){
 at(192,163,0,()=>{path('M-10 -18Q0 -22 10 -18L10 16Q0 22 -10 16Z',fabric('sand',11),'#6b4b2f')
 dot(0,14,13,12,fabric('tan',14),'#654e40',2);dot(0,14,8,8,fabric('sand',10),'#473933')})
 }else{
 at(192,165,0,()=>{let g=c.createLinearGradient(-20,0,20,1);g.addColorStop(0,'#21191c');g.addColorStop(.6,'#513833');g.addColorStop(1,'#211a1c')
 path('M-17 -19Q-2 -26 17 -17L15 18Q10 24 -16 21Z',g,'#23191a')
 path('M-13 11L9 4L-4 12M-12 -13L-13 12',null,'#382926',2)})
 }
 if(p.pants){at(192,149,0,()=>{path('M-18 -6Q0 -13 19 -5L16 36Q4 48 -16 37Z',fabric(p.pants,20));line('M-14 4Q-11 11 -18 15M13 3V37')})}
 })
 limb(192,181,192,bot?202:209,kx,ky,b,ankle,()=>{
 if(bot)cut('M177 183Q193 174 204 184L212 205H169Z')
 else cut('M174 176Q190 171 206 178Q205 192 203 209H172Z')
 if(p.pants)at(192,181,0,()=>{path('M-16 -4Q-3 -10 16 -5L16 24Q2 28 -16 23Z',fabric(p.pants,19));line('M-15 23H16')})
 })
 at(b,floor,-.21*m*s(pi*u*2),()=>{
 c.translate(-192,-222)
 if(!p.shoes){
 if(bot)cut('M165 203Q188 168 222 202L225 224H162Z')
 else cut('M169 203Q188 199 221 208L225 225H166Z')
 }else{
 if(bot)dot(191,202,17,12,fabric(p.pants||'sand',18),'#473832')
 shoe(193,209,bot?1.47:1.39)
 }
 })
 c.restore()
 }
 function arm(far){
 let sign=far?-1:1,aa=(.46*co(w-.22)+.08*f[4][2])*m*sign,elbow=-(.13+.14*(1+s(w))*m)
 if(bot){aa=Math.round(aa*80)/80;elbow=-.19-.18*m*(1+co(w))}
 c.save();if(far)c.filter='brightness(74%)'
 at(baseX+sign*3,dy+(bot?126:114),aa,()=>{
 c.translate(-192,bot?-126:-114)
 if(bot)cut('M179 118Q192 106 204 121L206 149L180 150Z')
 else cut('M174 109Q184 91 204 110L206 142L177 144Z')
 if(p.top)at(191,bot?126:113,0,()=>{path('M-16 0Q-13 -18 0 -16Q15 -14 16 1L16 24H-15Z',fabric(p.top,17));line('M-14 19H15')})
 pivot(192,141,0,0,elbow,()=>{
 if(bot)cut('M180 139Q196 130 205 139L210 169Q202 185 187 178L184 166L179 150Z')
 else cut('M176 135H205L204 147Q213 176 198 173Q187 178 187 151L176 150Z')
 if(p.top)at(192,142,0,()=>{path('M-15 -6Q0 -10 15 -5L16 10L-14 11Z',fabric(p.top,16));line('M-12 6H15')})
 })
 });c.restore()
 }
 leg(true);arm(true);leg(false)
 const tilt=(bot?.022:.048)*s(w)*m
 pivot(192,147,bodyX,dy,tilt,()=>{
 if(bot)cut('M158 107H231V148Q196 161 157 146Z')
 else cut('M162 92H228V145Q211 149 163 144Z')
 if(p.pants)at(192,151,0,()=>{path('M-20 -7H21L20 7H-20Z',fabric(p.pants));line('M-18 0H19')})
 jacket(194,bot?109:94,bot?55:58,bot?43:59)
 collar(195,bot?112:98,43,.12,true);insignia(211,bot?130:117,.61)
 })
 pivot(192,bot?109:94,bodyX+.9*m*f[2][2],dy*.58,(bot?.022:.035)*m*s(w-.7),()=>{
 if(bot)cut('M142 0H235V105Q197 124 143 108Z')
 else cut('M146 0H240V91Q212 105 146 91Z')
 lenses(bot?218:213,bot?83:54,0,bot?10:9)
 })
 arm(false)
}



function quad(t,m){
 const dragon=id==='dragon',f=sample(dragon?'dragonWalk':'dogWalk',t),a=t*TAU
 const dy=(dragon?2.1:3.1)*s(a*2-.4)*m,tx=1.5*f[0][2]*m,rot=(dragon?.046:.063)*s(a-.75)*m
 const bones=dragon?[
 [149,157,141,212,'M127 158L155 150L159 178Q148 192 152 204L162 218L156 224H122L122 186Z'],
 [230,158,244,212,'M216 153L243 147L248 201L258 225H233Q224 217 223 193Z']]:
 [[130,156,113,212,'M102 155L135 141L149 164Q144 179 127 190L119 202L128 225H93Z'],
 [206,157,215,212,'M188 153L229 150L218 199L238 225H202Q192 213 192 194Z']]
 function leg(front,far){
 const [x,y,u,v,shape]=bones[front],off=(far?.5:0)+(front?.23:0)
 let [dx,dh,r]=gait(t,off,cycle[id][1],front?11:9,.61)
 const gap=far?(front?-19:23):0,hx=x+tx+gap*.55,hy=y+dy+rot*(x-177)
 const fx=u+dx*m+gap,fy=v+dh*m-(far?3:0)
 const midX=(hx+fx)/2+(front?-6:9)*m*(.5+s(pi*r)**2),midY=(hy+fy)/2
 c.save();if(far)c.filter='brightness(84%) saturate(88%)'
 const j=front?u-6:u+2
 function piece(bounds){c.save();c.clip(new Path2D(bounds));cut(shape);c.restore()}
 limb(x,y,j,190,hx,hy,midX,midY,()=>piece('M68 132H290V197H68Z'))
 limb(j,190,u,212,midX,midY,fx,fy,()=>piece('M72 183H290V207H72Z'))
 at(fx,fy,.1*s(TAU*r)*m,()=>{c.translate(-u,-v);piece('M70 202H290V226H70Z');shoe(u,v,dragon?.93:.96)})
 c.restore()
 }
 leg(0,true);leg(1,true)
 pivot(135,dragon?178:141,tx,dy,rot+.18*m*s(a-1.1),()=>{
 if(dragon)cut('M61 117H113L143 156L128 202L85 210L60 186Z')
 else cut('M69 49H178V126L121 143L105 159L67 150Z')
 })
 pivot(177,158,tx,dy,rot,()=>{
 if(dragon)cut('M109 117L212 109L243 102L274 108L268 168L219 181L179 184L151 176L128 181L109 180Z')
 else cut('M109 123L180 116L233 133L252 171L202 179L171 185L148 177L102 175Z')
 })
 leg(0,false);leg(1,false)
 pivot(177,158,tx,dy,rot,()=>{
 if(dragon)cut('M135 124H244V167L223 177L159 174L129 185Z')
 else cut('M119 126H225V174L164 179L114 182Z')
 coat(dragon?[152,155]:[133,154],dragon?[224,155]:[203,152],0,.85)
 insignia(dragon?216:196,165,.65)
 if(dragon)pivot(214,135,0,0,.09*m*f[7][1],()=>cut('M106 108L181 114L213 122L221 141L179 158L142 173L104 161Z'))
 })
 const x=dragon?232:218,dyHead=dy*.6+rot*32+f[2][1]*m
 pivot(x,132,tx+f[2][2]*1.3*m,dyHead,-rot*.6,()=>{
 if(dragon)cut('M171 40H293V130L250 143L222 140L214 121L173 118Z')
 else cut('M165 44H275V156L222 160L183 145L169 126Z')
 lenses(dragon?246:236,92,0,11)
 collar(x,dragon?130:147,46,.36,true)
 })
}
function special(k,u){
 const a=s(pi*u)**2,b=s(TAU*u*2)*a
 if(id==='dragon'){
 const wave=sample('dragonFly',u*3)
 const bend=wave[5][1]*.27*a
 pivot(212,151,0,0,-bend*.55,()=>cut('M207 52L283 51L282 99L221 140L213 121L214 91L220 79L210 66Z'))
 cut('M128 177L149 155L212 158L209 115L215 96Q237 89 274 90L325 94V225H138Z')
 pivot(135,172,0,0,b*.15,()=>cut('M48 150L120 151L158 173L144 210L102 224H48Z'))
 coat([156,181],[227,166],2,.64)
 shoe(173,210,.72);shoe(252,192,.78);shoe(154,208,.87);shoe(229,200,.84);lenses(280,120,0,11);insignia(222,174,.65)
 pivot(213,155,0,0,bend,()=>cut('M59 35H194L207 68L217 81Q184 118 232 159L147 161L108 136L60 143Z'))
 }else if(id==='shisa'){
 cut('M90 135L166 120L202 161L272 174V226H90Z')
 pivot(146,131,0,0,.24*b,()=>cut('M88 67H183V126L112 147L88 133Z'))
 coat([134,154],[193,184],4,.77)
 pivot(208,173,0,3*a,.105*b,()=>{cut('M185 110H274V185L238 203L186 195L163 177Z');lenses(234,157,13,10);collar(202,187,48,.17,true);insignia(187,186,.62)})
 shoe(113,212);shoe(154,210,.83);shoe(250,210,.9);shoe(214,213)
 }else{
 const bot=id==='robot',ax=bot?213:164,ay=bot?119:117
 const arm=bot?'M206 108L227 96L232 75H260V126L222 131Z':'M122 79H150L175 103L178 127L127 134Z'
 c.save();c.clip(new Path2D('M0 0H350V255H0Z'+arm),'evenodd');c.drawImage(im,0,0,350,p.shoes?207:255,0,0,350,p.shoes?207:255);c.restore()
 shorts(192,bot?151:155,bot?60:72,bot?27:33)
 jacket(192,bot?108:97,bot?62:81,bot?43:61);collar(191,bot?109:101,50)
 shoe(bot?164:165,209,1.4,0,-1);shoe(220,209,1.4)
 if(bot)lenses(186,82,12,11,-.23);else lenses(193,54,15,12)
 insignia(201,bot?123:115,.67)
 pivot(ax,ay,0,0,(bot?.41:.16)*b,()=>{
 cut(arm)
 if(p.top)at(ax,ay,bot?-.75:.52,()=>{path(bot?'M-5 -12Q6 -16 17 -10V10Q3 15 -5 9Z':'M-15 -14Q9 -17 9 -4L8 9Q2 16 -15 14Z',fabric(p.top,14));line(bot?'M14 -11V10':'M-12 -12V13')})
 })
 }
}
function render(ctx,img,opts,k,time=0,amp=1){
 begin(opts,img,k,time)
 if(k==='front'||k==='quarter')rest(k,time)
 else if(k==='walk'&&id==='dog'){
 const j=Math.floor(time*58+1e-5)%58,q=Joints.paw[j]
 c.drawImage(im,j%8*350,Math.floor(j/8)*255,350,255,0,0,350,255)
 walkingAnimal([270+q[0][0],85+q[0][1]],[138+q[1][0],146+q[1][1]],[220+q[2][0],146+q[2][1]],q.slice(3))
 }else if(k==='walk'&&(id==='robot'||id==='deforme'))biped(time,amp)
 else if(k==='walk')quad(time,amp)
 else if(k.endsWith('Key'))special(k,time)
 else{c.drawImage(im,0,0)
 if(k==='stand'&&id!=='dog'&&id!=='cat'){c.clearRect(0,0,350,255);if(id==='robot'||id==='deforme')biped(0,0);else quad(0,0)}
 else sidePose(k)}
 finish(ctx,k==='front'||k==='quarter'?faces[id][3+1]-6:id==='deforme'?94:115, k==='walk'&&['shisa','dragon','dog'].includes(id)?237:192)
}
return {render,cat,cycle}
})()












function startFamily(C,o){
 const {id,stage,prop,parts,outfit}=o,c=C.getContext('2d'),key=Nest.roles[id],z=Nest.z(stage),assets={},dirUrl='preview/family/white/'
 let x=325,face=1,seq=[],elapsed=0,paused=false,disposed=false,last=0,raf,serial=0,heart=0,action='idle',loading=false
 const [N,stride]=Tailor.cycle[id];
 let clock=0,pending=null,nextAuto=4+Math.random()*3,ballX=140,ballStart=140,ballEnd=140
 const dims={bench:[455,180,165],desk:[462,222,151],sofa:[20,175,208],mat:[215,310,220],ball:[130,330,55],cushion:[68,288,178]}
 const motionPose=k=>k==='walk'&&id!=='dog'?'stand':k
 function drawProp(p,a=null){const im=assets['prop:'+p];if(!im)return;let [xx,yy,w]=dims[p];if(a!==null)xx=a-w/2;c.drawImage(im,xx,yy,w,w*im.height/im.width)}
 function paint(){
 const part=seq[0],k=part?.[0]||'front',cycles=part?.[2]||2,raw=k==='walk'?Math.min(cycles,Math.floor(elapsed*60+1e-6)/N):0;
 const f=raw,edge=.16,smoothNear=v=>v*v*(2/edge-v/(edge*edge)),d=id==='dog'?f:f<edge?smoothNear(f):f>cycles-edge?cycles-smoothNear(cycles-f):f;
 const px=x+face*stride*z*d,u=part?Math.min(1,elapsed/part[1]):0,fly=k==='flyKey'?Math.sin(Math.PI*u)**2*(42+6*Math.sin(6*Math.PI*u)):0
 c.drawImage(assets.bg,0,0,650,433)
 if(prop&&!((action==='play'&&prop==='ball')||(action==='study'&&prop==='desk')||(action==='rest'&&prop==='cushion')))drawProp(prop)
 if(action==='study')drawProp('desk');
 if(action==='rest'&&prop==='cushion')drawProp('cushion');
 if(action==='play'){if(part?.[3]==='ball')ballX=ballStart+(ballEnd-ballStart)*(1-Math.pow(1-u,3));drawProp('ball',ballX)}
 c.save();c.translate(px,382);c.scale(z,z);c.fillStyle='#48281932';c.beginPath();c.ellipse(10,0,k==='walk'||k==='stand'?90:61,8,0,0,Math.PI*2);c.fill();c.restore()
 c.save();c.translate(px,382-z*fly);c.scale((k==='front'?1:face)*z,z);c.translate(-192,-222)
 Tailor.render(c,assets[k],o,k,k==='walk'?f:k.endsWith('Key')?u:clock,k==='walk'?Math.min(1,Math.min(f,cycles-f)*6):1)
 c.restore()
 if(heart>0){const a=heart/1.45;c.save();c.globalAlpha=Math.min(1,a*2);c.font='34px sans-serif';c.fillStyle='#da6565';c.fillText('♥',px+54,116+heart*26);c.restore()}
 C.dataset.motion=k;C.dataset.action=action;C.dataset.position=String(Math.round(px));
 }
 function advance(dt){
 clock+=dt;elapsed+=dt;heart=Math.max(0,heart-dt)
 while(seq.length&&elapsed>=seq[0][1]){let [k,t,n,tag]=seq.shift();elapsed-=t;if(k==='walk')x+=face*(n||2)*stride*z;if(tag==='ball')ballX=ballEnd}
 if(!seq.length&&!loading){if(pending){const q=pending;pending=null;request(q)}else{action='idle';if(!paused&&clock>=nextAuto){nextAuto=clock+8+Math.random()*6;request((['walk','walk','quarter','study','rest',...(prop==='ball'?['play']:[])])[Math.floor(Math.random()*(prop==='ball'?6:5))])}}}
 paint()
 }
 function tick(now){if(disposed)return
 if(!paused&&!document.hidden&&assets.bg&&C.getBoundingClientRect().top<innerHeight&&C.getBoundingClientRect().bottom>0)advance(Math.max(0,Math.min(.04,(now-last)/1000)))
 last=now;raf=requestAnimationFrame(tick)}
 function walkTo(target){
 const delta=target-x,step=stride*z,sign=delta<0?-1:1
 if(Math.abs(delta)<step*.55)return []
 const max=Math.max(0,Math.floor((sign>0?520-x:x-130)/step))
 const n=Math.min(max,Math.max(1,Math.round(Math.abs(delta)/step)))
 if(n<1)return []
 face=sign
 return [['quarter',.34],...(id==='dog'?[['side',.21]]:[]),['stand',.16],['walk',n*N/60,n],['stand',.23],...(id==='dog'?[['side',.22]]:[]),['quarter',.32]]
 }
 async function request(k){
 if(!assets.front||!assets.bg||loading||seq.length){pending=k;return}
 nextAuto=clock+9+Math.random()*5
 const token=++serial;loading=true
 let next=[],goal=null,activity=k
 if(k==='praise'||k==='pat'){heart=1.45;activity='praise';next=[['front',1.45]]}
 else if(k==='walk'){goal=x<325?475:175;activity='walk';next=walkTo(goal)}
 else if(k==='play'){activity='play';ballX=x<325?490:145;ballStart=ballX;ballEnd=x<325?560:90;goal=ballX+(ballX>x?-70:70);next=[...walkTo(goal),['stand',.35], [id==='dog'?'side':key,id==='dog'?1.25:1.7,0,'ball'],['quarter',.4]]}
 else if(k==='study'){activity='study';goal=400;next=[...walkTo(goal),['quarter',.5],['front',3.2]]}
 else if(['rest','sleep','curl','sit'].includes(k)){activity='rest';goal=188;next=[...walkTo(goal),['quarter',.6],['front',3.1]]}
 else if(k==='front')next=[]
 else if(k==='quarter')next=[['quarter',1.2]]
 else if(k==='stand')next=[['quarter',.34],['stand',1.15],['quarter',.36]]
 else{activity='special';next=[['quarter',.32],['stand',.36],[key,id==='dog'?1.18:1.88],['stand',.36],['quarter',.32]]}
 try{await Promise.all([...new Set(next.map(a=>a[0]))].map(async a=>assets[a]=await Nest.load(Nest.path(id,motionPose(a)))))}catch(e){loading=false;C.dataset.action='idle';console.warn('PET motion asset',e);return}
 if(disposed||token!==serial)return
 action=activity;elapsed=0;seq=next;loading=false;last=performance.now();if(assets.bg&&assets.front)paint()
 }
 C.player={request,frame:async dt=>{paused=true;advance(dt);return C.dataset.motion}}
 Promise.all([Nest.load(dirUrl+'habitat.jpg'),Nest.load(Nest.path(id,'front')),...[...new Set(['desk','cushion','ball',prop].filter(Boolean))].map(async p=>{assets['prop:'+p]=await Nest.load(dirUrl+(p==='mat'?'rug':p)+'.webp')})]).then(([bg,front])=>{if(disposed)return;Object.assign(assets,{bg,front});paint();C.dataset.ready='1';last=performance.now();raf=requestAnimationFrame(tick);if(pending){let q=pending;pending=null;request(q)}})
 return ()=>{disposed=true;cancelAnimationFrame(raf)}
}

function startWhite(C,opts){
const ctx=C.getContext("2d"),speech={},statusEl={},auto={checked:true},MANIFEST={
  "frontFlip": {
    "name": "frontFlip",
    "frames": 26,
    "duration": 0.43333333333333335,
    "files": [
      "frontFlip-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "FrontIdle": {
    "name": "FrontIdle",
    "frames": 240,
    "duration": 4.0,
    "files": [
      "FrontIdle-0.webp",
      "FrontIdle-1.webp",
      "FrontIdle-2.webp",
      "FrontIdle-3.webp",
      "FrontIdle-4.webp",
      "FrontIdle-5.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "FrontPraise": {
    "name": "FrontPraise",
    "frames": 90,
    "duration": 1.5,
    "files": [
      "FrontPraise-0.webp",
      "FrontPraise-1.webp",
      "FrontPraise-2.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "Sit": {
    "name": "Sit",
    "frames": 180,
    "duration": 3.0,
    "files": [
      "Sit-0.webp",
      "Sit-1.webp",
      "Sit-2.webp",
      "Sit-3.webp",
      "Sit-4.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "Sleep": {
    "name": "Sleep",
    "frames": 180,
    "duration": 3.0,
    "files": [
      "Sleep-0.webp",
      "Sleep-1.webp",
      "Sleep-2.webp",
      "Sleep-3.webp",
      "Sleep-4.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "Curl": {
    "name": "Curl",
    "frames": 210,
    "duration": 3.5,
    "files": [
      "Curl-0.webp",
      "Curl-1.webp",
      "Curl-2.webp",
      "Curl-3.webp",
      "Curl-4.webp",
      "Curl-5.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "Idle": {
    "name": "Idle",
    "frames": 180,
    "duration": 3.0,
    "files": [
      "Idle-0.webp",
      "Idle-1.webp",
      "Idle-2.webp",
      "Idle-3.webp",
      "Idle-4.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "Walk": {
    "name": "Walk",
    "frames": 58,
    "duration": 0.9666666666666667,
    "files": [
      "Walk-0.webp",
      "Walk-1.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "Trot": {
    "name": "Trot",
    "frames": 34,
    "duration": 0.5666666666666667,
    "files": [
      "Trot-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "Run": {
    "name": "Run",
    "frames": 26,
    "duration": 0.43333333333333335,
    "files": [
      "Run-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "Meow": {
    "name": "Meow",
    "frames": 90,
    "duration": 1.5,
    "files": [
      "Meow-0.webp",
      "Meow-1.webp",
      "Meow-2.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "idleWalk": {
    "name": "idleWalk",
    "frames": 23,
    "duration": 0.38333333333333336,
    "files": [
      "idleWalk-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "idleTrot": {
    "name": "idleTrot",
    "frames": 23,
    "duration": 0.38333333333333336,
    "files": [
      "idleTrot-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "idleRun": {
    "name": "idleRun",
    "frames": 23,
    "duration": 0.38333333333333336,
    "files": [
      "idleRun-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "walkIdle": {
    "name": "walkIdle",
    "frames": 23,
    "duration": 0.38333333333333336,
    "files": [
      "walkIdle-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "trotIdle": {
    "name": "trotIdle",
    "frames": 23,
    "duration": 0.38333333333333336,
    "files": [
      "trotIdle-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "runIdle": {
    "name": "runIdle",
    "frames": 23,
    "duration": 0.38333333333333336,
    "files": [
      "runIdle-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "Swipe": {
    "name": "Swipe",
    "frames": 54,
    "duration": 0.9,
    "files": [
      "Swipe-0.webp",
      "Swipe-1.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "frontSide": {
    "name": "frontSide",
    "frames": 39,
    "duration": 0.65,
    "files": [
      "frontSide-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "sideFront": {
    "name": "sideFront",
    "frames": 39,
    "duration": 0.65,
    "files": [
      "sideFront-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "sitIdle": {
    "name": "sitIdle",
    "frames": 31,
    "duration": 0.5166666666666667,
    "files": [
      "sitIdle-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "idleSit": {
    "name": "idleSit",
    "frames": 31,
    "duration": 0.5166666666666667,
    "files": [
      "idleSit-0.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "sitSleep": {
    "name": "sitSleep",
    "frames": 45,
    "duration": 0.75,
    "files": [
      "sitSleep-0.webp",
      "sitSleep-1.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "sleepSit": {
    "name": "sleepSit",
    "frames": 45,
    "duration": 0.75,
    "files": [
      "sleepSit-0.webp",
      "sleepSit-1.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "sleepCurl": {
    "name": "sleepCurl",
    "frames": 41,
    "duration": 0.6833333333333333,
    "files": [
      "sleepCurl-0.webp",
      "sleepCurl-1.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  },
  "curlSleep": {
    "name": "curlSleep",
    "frames": 41,
    "duration": 0.6833333333333333,
    "files": [
      "curlSleep-0.webp",
      "curlSleep-1.webp"
    ],
    "cols": 5,
    "per": 40,
    "w": 265,
    "h": 193,
    "anchor": [
      145.75,
      170.2941176470588
    ]
  }
},DATA=new Proxy({},{get:(_,key)=>"preview/family/white/"+key});let disposed=false,raf=0;
const assets=new Map(), pending=new Map();
function load(name){if(assets.has(name))return Promise.resolve(assets.get(name));if(pending.has(name))return pending.get(name);const p=new Promise((ok,fail)=>{const i=new Image;i.onload=()=>{assets.set(name,i);pending.delete(name);ok(i)};i.onerror=e=>{pending.delete(name);fail(e)};i.src=DATA[name]});pending.set(name,p);return p}
const baseNames=['habitat.jpg','rug.webp','cushion.webp','ball.webp','bench.webp','desk.webp','sofa.webp'];
const pinned=new Set(baseNames); let serial=0;
const scale=Nest.z(opts.stage),fps=60,dtFrame=1/fps;
const gaitPaws=[4,6,8,10],gaitRates={};
function median(a){const v=[...a].sort((x,y)=>x-y);return v.length?v[Math.floor(v.length/2)]:null}
for(const [name,prior] of Object.entries({Walk:.198111*320*.83,Trot:.537*320*.83,Run:1.409*320*.83})){
 const poses=Joints[name],groundY=gaitPaws.map(j=>Math.max(...poses.map(f=>f[j][1]))),deltas=[];
 for(let i=0;i<poses.length;i++){
  const a=poses[i],b=poses[(i+1)%poses.length],v=[];
  for(let k=0;k<gaitPaws.length;k++){const j=gaitPaws[k],dx=a[j][0]-b[j][0];
   if(a[j][1]>=groundY[k]-2&&b[j][1]>=groundY[k]-2&&dx>0)v.push(dx*fps);
  }
  const measured=median(v);
  deltas.push(measured===null?prior:Math.max(prior*.78,Math.min(prior*1.22,measured)));
 }
 // The average is used to plan complete strides; the support-paw-derived speed is used per rendered frame.
 gaitRates[name]=deltas;
}
const timings=Object.fromEntries(Object.entries(gaitRates).map(([k,v])=>[k,v.reduce((a,b)=>a+b,0)/v.length*scale]));
let pos=332,dir=1,ground=382,clock=0,current='FrontIdle',stateStart=0,plan=[],mode='idle',last=performance.now(),nextAuto=2.6,activeId=0,ballX=495,ballVX=0,heartAt=-10,paused=false,ready=false,pendingAction=null,normalizing=false;
let frameInState=0,firstFrame=true,accumulator=0,frameSerial=0,waitingSheet=false,autoBag=[],autoLast=null;
let activeSheet='',debugMode=false;
function hotSheets(){const hot=new Set([activeSheet]);const m=MANIFEST[current];if(m){const i=frameInState%m.frames;hot.add(m.files[Math.floor(i/m.per)]);hot.add(m.files[Math.floor(Math.min(m.frames-1,i+12)/m.per)])}if(plan[1])hot.add(MANIFEST[plan[1].name].files[0]);return hot}
function trim(){if(debugMode)return;const hot=hotSheets();let atlases=[...assets.keys()].filter(x=>!pinned.has(x));while(atlases.length>9){const at=atlases.findIndex(n=>!hot.has(n));if(at<0)break;const n=atlases.splice(at,1)[0];assets.delete(n)}}
function warm(name,frame=0){const m=MANIFEST[name],i=Math.floor(frame/m.per);return load(m.files[i]).then(im=>{trim();return im})}
function frameSheet(name,i){const m=MANIFEST[name];return m.files[Math.floor((i%m.frames)/m.per)]}
function sprite(name,time,x,y,face){
 const m=MANIFEST[name];if(!m)return;
 const i=frameInState%m.frames,sheet=frameSheet(name,i),bitmap=assets.get(sheet);
 if(!bitmap)return;activeSheet=sheet;
 const k=i%m.per,sx=k%m.cols*m.w,sy=Math.floor(k/m.cols)*m.h;
 renderFrame(bitmap,sx,sy,m,x,y,face);
 const kNext=(i+12)%m.frames;warm(name,kNext).catch(()=>{});
}
function renderFrame(im,sx,sy,m,x,y,face){ctx.save();ctx.translate(x,y);ctx.scale(face,1);const rs=350/m.w,ry=255/m.h;ctx.scale(scale,scale);ctx.translate(-m.anchor[0]*rs,-m.anchor[1]*ry);Tailor.cat(ctx,opts,im,sx,sy,m,m.files.indexOf(activeSheet)*m.per+Math.round(sy/m.h)*m.cols+Math.round(sx/m.w));ctx.restore()}
function img(n,x,y,w){const i=assets.get(n);if(i)ctx.drawImage(i,x,y,w,w*i.height/i.width)}
function setMsg(t){speech.textContent=t}
function label(){statusEl.textContent=({idle:'のんびり',walk:'おさんぽ中',trot:'小走り中',run:'走っています',play:'ボール遊び',sit:'おすわり',sleep:'すやすや…',curl:'まんまる…',turning:'向きを変えています',praise:'うれしい！',study:'勉強中'})[mode]||'準備中';[].forEach(b=>b.classList.toggle('on',b.dataset.action===mode))}
function phase(){const m=MANIFEST[current];return (frameInState%m.frames)/fps}
function step(name,v=0,count=1,whenDone=null,face=null){const m=MANIFEST[name];return {name,v,t:m.duration*count,whenDone,face}}
const endPose={FrontIdle:'front',FrontPraise:'front',frontFlip:'front',frontSide:'sideSit',sideFront:'front',sitIdle:'stand',idleSit:'sideSit',Sit:'sideSit',sitSleep:'sleep',Sleep:'sleep',sleepCurl:'curl',Curl:'curl',curlSleep:'sleep',sleepSit:'sideSit',idleWalk:'walk',Walk:'walk',walkIdle:'stand',idleTrot:'trot',Trot:'trot',trotIdle:'stand',idleRun:'run',Run:'run',runIdle:'stand',Meow:'stand',Swipe:'stand',Idle:'stand'};
function startPart(){
 if(!plan.length){mode='idle';current='FrontIdle';stateStart=clock;frameInState=0;firstFrame=true;normalizing=false;nextAuto=clock+1.5+Math.random()*2.3;label();if(pendingAction){const a=pendingAction;pendingAction=null;launch(a.action,a.target)}else{setMsg('今日は何を勉強しようかな？');warm('FrontIdle').catch(()=>{})}return}
 const p=plan[0];current=p.name;if(p.face!==null)dir=p.face;stateStart=clock;frameInState=0;firstFrame=true;warm(current).catch(()=>{});if(plan[1])warm(plan[1].name).catch(()=>{});
}
function enqueue(seq,m,msg){plan=seq;mode=m;setMsg(msg);label();startPart()}
function stop(){plan=[];current='FrontIdle';stateStart=clock;frameInState=0;firstFrame=true;mode='idle';pendingAction=null;normalizing=false;nextAuto=clock+2;label()}
function turnPrefix(face){const z=[];if(dir!==face){const f=step('frontFlip',0,1,null,dir);f.flipAfter=face;z.push(f)}z.push(step('frontSide',0,1,null,face),step('sitIdle',0,1,null,face));return z}
function toFront(pose){const z=[];if(pose==='front')return z;
 if(pose==='curl')z.push(step('curlSleep'),step('sleepSit'));
 else if(pose==='sleep')z.push(step('sleepSit'));
 else if(pose==='walk'||pose==='trot'||pose==='run'){const n=pose+'Idle';z.push(step(n,timings[pose[0].toUpperCase()+pose.slice(1)]/2),step('idleSit'))}
 else if(pose==='stand')z.push(step('idleSit'));
 z.push(step('sideFront'));return z
}
function moveTo(target,kind='Walk',depth=382,from=pos,fromY=ground){
 target=Math.min(505,Math.max(145,target));let d=target-from;
 if(Math.abs(d)<14){if(Math.abs(depth-fromY)>5){let q=step('Walk',0,1,null,dir);q.y0=fromY;q.y1=depth;return [q]}return []}
 let face=d>0?1:-1;let v=timings[kind],dur=MANIFEST[kind].duration,trans=.38333;let length=Math.abs(d);
 let n=Math.max(1,Math.round((length-v*trans)/(v*dur)));
 if(kind==='Run'&&(length<250||n>1)){kind='Trot';v=timings[kind];n=Math.max(1,Math.round((length-v*trans)/(v*MANIFEST[kind].duration)))}
 let dist=v*(MANIFEST[kind].duration*n+trans);if(from+face*dist<128||from+face*dist>530){kind='Walk';v=timings[kind];n=Math.max(1,Math.round((length-v*trans)/(v*MANIFEST[kind].duration)))}
 const seq=[step('idle'+kind,v/2,1,null,face),step(kind,v,n,null,face),step(kind.toLowerCase()+'Idle',v/2,1,null,face)];let sum=seq.reduce((z,p)=>z+p.t,0),elapsed=0;for(let p of seq){p.y0=fromY+(depth-fromY)*elapsed/sum;elapsed+=p.t;p.y1=fromY+(depth-fromY)*elapsed/sum}return seq
}
function faceOf(seq,fallback=dir){return seq.find(p=>p.face!==null)?.face??fallback}
function chooseDestination(){const locations=[155,232,318,410,492].filter(x=>Math.abs(x-pos)>85);return locations[Math.floor(Math.random()*locations.length)]}
function chooseAuto(){
 if(!autoBag.length){autoBag=['walk','trot','sit','look','study','sleep','curl','praise','meow',...(opts.prop==='ball'?['play']:[])];
 for(let i=autoBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[autoBag[i],autoBag[j]]=[autoBag[j],autoBag[i]]}
 if(autoBag[0]===autoLast&&autoBag.length>1)[autoBag[0],autoBag[1]]=[autoBag[1],autoBag[0]]}
 autoLast=autoBag.shift();return autoLast;
}
function runTurn(fromFace,toFace){
 const z=[step('idleSit',0,1,null,fromFace),step('sideFront',0,1,null,fromFace)];
 if(fromFace!==toFace){let f=step('frontFlip',0,1,null,fromFace);f.flipAfter=toFace;z.push(f)}
 z.push(step('frontSide',0,1,null,toFace),step('sitIdle',0,1,null,toFace));return z
}
function launch(action,target){
 if(action==='sit'){enqueue([step('FrontIdle',0,2)],'sit','ここでひと休みしよう。');return}
 if(action==='praise'){heartAt=clock;enqueue([step('FrontPraise')],'praise','ありがとう！次も頑張ろうね。');return}
 if(action==='look'||action==='meow'){
  const side=pos<325?1:-1,pre=turnPrefix(side);
  enqueue([...pre,step(action==='meow'?'Meow':'Idle'),...toFront('stand')],action,action==='meow'?'にゃあ♪':'きょろきょろ…何かないかな？');return
 }
 if(action==='walk'||action==='trot'){
  let kind=action==='walk'?'Walk':'Trot',seq=moveTo(target??chooseDestination(),kind,382);let f=faceOf(seq);
  enqueue([...turnPrefix(f),...seq,step('Idle'),...toFront('stand')],action,action==='walk'?'海辺をおさんぽ。':'ちょっと小走り！');return
 }
 if(action==='run'){
  let left=pos<325,staging=left?150:500,f=left?1:-1,v=timings.Run,seq=moveTo(staging,'Walk'),f1=faceOf(seq,f),pre=turnPrefix(f1);
  if(seq.length&&f1!==f)seq.push(...runTurn(f1,f));else f=f1;
  enqueue([...pre,...seq,step('idleRun',v/2,1,null,f),step('Run',v,1,null,f),step('runIdle',v/2,1,null,f),...toFront('stand')],'run','よーい、そーれ！');return
 }
 if(action==='sleep'||action==='curl'){
  ballX=510;ballVX=0;let seq=moveTo(opts.prop==='cushion'?190:chooseDestination(),'Walk',opts.prop==='cushion'?337:382),f=faceOf(seq);
  const wait=action==='curl'?0:1;
  enqueue([...turnPrefix(f),...seq,step('idleSit'),step('sitSleep'),...(wait?[step('Sleep')]:[]),step('sleepCurl'),step('Curl',0,3),step('curlSleep'),step('sleepSit'),step('sideFront')],action,action==='curl'?'まるくなって、おやすみ。':'ふかふかのクッションでお昼寝…');return
 }
 if(action==='study'){ballX=150;ballVX=0;let seq=moveTo(450,'Walk',337),f=faceOf(seq);enqueue([...turnPrefix(f),...seq,step('idleSit'),step('Sit',0,3),step('sideFront')],'study','今日の理科、どこを復習する？');return}
 if(action==='play'){ballX=pos<330?505:145;ballVX=0;let dest=ballX+(pos<330?-54:54),seq=moveTo(dest,'Trot'),f=faceOf(seq);enqueue([...turnPrefix(f),...seq,step('Swipe'),step('Meow'),...toFront('stand')],'play','ボールを見つけたよ！');return}
}
function request(action,target){
 if(current==='FrontIdle'&&(!plan.length||mode==='sit')){plan=[];pendingAction=null;launch(action,target);return}
 pendingAction={action,target};if(normalizing)return;
 // Wait for the active motion cycle to finish before returning to the normal front pose.
 if(plan.length){const p=plan[0],D=MANIFEST[current].frames;const boundary=(Math.floor(frameInState/D)+1)*D/fps;p.t=Math.min(p.t,boundary);plan=plan.slice(0,1)}
}
function process(dt){
 if(plan.length){
 const p=plan[0],el=frameInState/fps;let v=p.v;const contact=gaitRates[p.name];if(v&&contact)v=contact[(frameInState-1+contact.length)%contact.length]*scale;
 if(p.name.startsWith('idle')&&p.name!=='idleSit')v*=Math.max(0,Math.min(1,el/p.t))*2;
 if(p.name.endsWith('Idle')&&p.name!=='Idle'&&p.name!=='FrontIdle'&&p.name!=='sitIdle')v*=Math.max(0,Math.min(1,1-el/p.t))*2;
 pos+=v*dir*dt;pos=Math.max(118,Math.min(542,pos));if(p.y0!==undefined)ground=p.y0+(p.y1-p.y0)*Math.max(0,Math.min(1,el/p.t));
 if(p.name==='Swipe'&&el>.43&&!p.hit){p.hit=true;ballVX=dir*75;heartAt=clock}
 if(frameInState>=Math.round(p.t*fps)){if(p.flipAfter!==undefined)dir=p.flipAfter;plan.shift();
  if(pendingAction&&!normalizing){const pose=endPose[p.name]||'front';plan=toFront(pose);normalizing=true;mode='turning';label()}
  startPart()}
 }else if(auto.checked&&!paused&&clock>=nextAuto){request(chooseAuto());nextAuto=clock+4}
 if(ballVX){ballX+=ballVX*dt;ballVX*=Math.pow(.04,dt);ballX=Math.max(140,Math.min(555,ballX));if(Math.abs(ballVX)<.3)ballVX=0}
}
function render(){
 const h=assets.get('habitat.jpg');if(h)ctx.drawImage(h,0,0,650,433);else {ctx.fillStyle='#edddbb';ctx.fillRect(0,0,650,433)}
 if(opts.prop==='sofa')img('sofa.webp',28,169,220);if(opts.prop==='mat')img('rug.webp',222,309,208);if(opts.prop==='bench')img('bench.webp',464,173,148);if(opts.prop==='desk'||mode==='study')img('desk.webp',470,223,133);if(opts.prop==='cushion')img('cushion.webp',90,285,185);
 const b=assets.get('ball.webp');if(b&&(mode==='play'||opts.prop==='ball'))ctx.drawImage(b,ballX-27,382-49,54,54*b.height/b.width);
 // visible floor contact shadow, follows the cat continuously
 ctx.save();ctx.translate(pos,ground+2);ctx.scale(1,.19);const g=ctx.createRadialGradient(0,0,5,0,0,78);g.addColorStop(0,'#5545324a');g.addColorStop(1,'#55453200');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,78,0,Math.PI*2);ctx.fill();ctx.restore();
 const t=phase();let y=ground;if(['sleep','curl'].includes(mode)){statusEl.textContent=current==='Curl'?'まんまる…':current==='Sleep'?'すやすや…':current==='sleepCurl'?'丸まっています':'クッションへ'}
 if(opts.prop==='cushion'){if(['Sleep','Curl','sleepCurl','curlSleep'].includes(current))y=ground+8;else if(current==='sitSleep')y=ground+8*Math.min(1,t/MANIFEST.sitSleep.duration);else if(current==='sleepSit')y=ground+8*(1-Math.min(1,t/MANIFEST.sleepSit.duration));} // cushion surface
 sprite(current,t,pos,y,dir);C.dataset.motion=current;C.dataset.mode=mode;C.dataset.poseFrame=String(frameInState%MANIFEST[current].frames);C.dataset.frameSerial=String(++frameSerial);C.dataset.position=pos.toFixed(3);C.dataset.ground=ground.toFixed(3);C.dataset.direction=String(dir);C.dataset.waitingSheet=String(waitingSheet);
 if(clock-heartAt<2.2){const u=(clock-heartAt)/2.2;ctx.save();ctx.globalAlpha=1-u;ctx.font='26px sans-serif';ctx.fillText('♥',pos+dir*35,ground-145-u*30);ctx.fillStyle='#c78571';ctx.fillText('♥',pos+dir*58,ground-130-u*48);ctx.restore()}
 if(['Sleep','Curl'].includes(current)){ctx.fillStyle='#437c79';ctx.font='bold 15px system-ui';ctx.fillText('Z z',pos+dir*55,ground-80+Math.sin(clock*3)*3)}
}
function currentReady(){const m=MANIFEST[current],i=frameInState%m.frames,f=frameSheet(current,i);if(assets.has(f)){waitingSheet=false;return true}waitingSheet=true;C.dataset.waitingSheet="true";warm(current,i).catch(()=>{});return false}
function paintFirst(){if(!currentReady())return false;firstFrame=false;render();return true}
function stepOne(){
 if(firstFrame)return paintFirst();
 // Check the exact next frame before changing the position/clock, including an atlas seam.
 const m=MANIFEST[current],i=(frameInState+1)%m.frames;
 if(!assets.has(frameSheet(current,i))){waitingSheet=true;C.dataset.waitingSheet="true";warm(current,i).catch(()=>{});return false}
 // A complete clip reaches its last pose before the next clip's first pose.
 frameInState++;clock+=dtFrame;process(dtFrame);
 if(firstFrame)return paintFirst();
 if(!currentReady())return false;
 render();return true;
}
function tick(now){
 const dt=Math.max(0,Math.min(.025,(now-last)/1000));last=now;
 if(ready&&!paused&&!document.hidden){
  if(firstFrame){paintFirst();accumulator=0}
  else{accumulator=Math.min(dtFrame*1.25,accumulator+dt);if(accumulator>=dtFrame-.001){const ok=stepOne();accumulator=ok?Math.max(0,accumulator-dtFrame):0}}
 }
 if(!disposed)raf=requestAnimationFrame(tick)
}
// Manual inspection advances exactly one visible frame per call, never jumping across an unloaded atlas.
C.player={request,stop,frame:async dt=>{paused=true;if(firstFrame){await warm(current,frameInState%MANIFEST[current].frames);paintFirst();return current}
 const m=MANIFEST[current];await warm(current,(frameInState+1)%m.frames);stepOne();if(firstFrame){await warm(current,0);paintFirst()}return current},
 trace:()=>({motion:current,frame:frameInState%MANIFEST[current].frames,position:pos,dir,mode,waitingSheet,serial:frameSerial,autoLast,timings})
}
Promise.all([...baseNames.map(load),warm('FrontIdle')]).then(()=>{if(!disposed){ready=true;last=performance.now();C.dataset.ready="1";label();paintFirst();raf=requestAnimationFrame(tick)}})
return ()=>{disposed=true;cancelAnimationFrame(raf);assets.clear()}
}