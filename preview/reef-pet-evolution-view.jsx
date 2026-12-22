function ScienceBuddyEvolutionProgress({s,onChanged}){
 const count=buddyEvoCount(s),stage=buddyEvoLevel(s),gate=buddyEvoPending(s),style=buddyEvoVisibleStyle(s);
 const next=BUDDY_EVO_LEVELS[stage+1];
 const choose=id=>{
  const next=buddyDispatch({type:"evo-choice",gate,id});
  if(buddyEvoAdult(next))onChanged?.("新しい大人の姿を図鑑に登録したよ！");
  else onChanged?.("どんな大人になるかはお楽しみ！");
 };
 return <section className="buddy-evo-progress" aria-label="相棒の成長">
  <div className="buddy-evo-heading"><b>Lv.{stage+1} / 5　{buddyEvoLabel(s)}</b><span>育成 {count} 回</span></div>
  <div className="buddy-evo-stages">{BUDDY_EVO_LEVELS.map(([n,label],i)=><div key={label} className={i<=stage?"done":""}><span>{i+1}</span><small>{label}</small></div>)}</div>
  <p>{style?BUDDY_EVO_ROUTES[style].name+" に成長！":buddyEvoAdult(s)?"大人に成長しました！":buddyIsOku(s)?"どんな大人になるかはひみつ。":next?"次の段階まで成長あと "+(next[0]-count)+" 回":"もうすぐ大人！"}</p>
  {gate&&<div className="buddy-evo-event"><b>成長イベント：{BUDDY_EVO_PROMPTS[BUDDY_EVO_GATES.indexOf(gate)][0]}</b><p>好きな行動を選ぼう。完成姿は大人になるまでのお楽しみ！</p>
   <div className="buddy-evo-choice">{buddyEvoOrder(gate,s.evoCycle).map(id=><button key={id} type="button" onClick={()=>choose(id)}>{BUDDY_EVO_PROMPTS[BUDDY_EVO_GATES.indexOf(gate)][1][Object.keys(BUDDY_EVO_ROUTES).indexOf(id)]}</button>)}</div>
  </div>}
 </section>;
}

const buddySilCache=new Map();
function buddySilhouette(src){
 if(buddySilCache.has(src))return buddySilCache.get(src);
 const promise=new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>{try{
   const cn=document.createElement("canvas");cn.width=160;cn.height=160;
   const ctx=cn.getContext("2d",{willReadFrequently:true}),k=Math.min(160/img.naturalWidth,160/img.naturalHeight),w0=img.naturalWidth*k,h0=img.naturalHeight*k;
   ctx.drawImage(img,(160-w0)/2,(160-h0)/2,w0,h0);
   const image=ctx.getImageData(0,0,160,160),data=image.data,w=160,h=160;
   const visited=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
   function add(x,y){if(x<0||x>=w||y<0||y>=h)return;const j=y*w+x;if(visited[j])return;const q=j*4,r=data[q],g=data[q+1],b=data[q+2];if(!(data[q+3]<25||(r>205&&g>190&&b>165&&Math.max(r,g,b)-Math.min(r,g,b)<70)))return;visited[j]=1;queue[tail++]=j}
   for(let x=0;x<w;x++){add(x,0);add(x,h-1)}for(let y=0;y<h;y++){add(0,y);add(w-1,y)}
   while(head<tail){const j=queue[head++],x=j%w,y=Math.floor(j/w);add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1)}
   for(let j=0;j<w*h;j++){const q=j*4;data[q]=data[q+1]=data[q+2]=0;data[q+3]=visited[j]?0:255}
   ctx.putImageData(image,0,0);resolve(cn.toDataURL("image/png"));
  }catch(e){reject(e)}};
  img.onerror=reject;img.src=src;
 });buddySilCache.set(src,promise);return promise;
}
function BuddyEvoSilhouette({src}){
 const [url,setUrl]=React.useState(null);
 React.useEffect(()=>{let active=true;buddySilhouette(src).then(u=>{if(active)setUrl(u)}).catch(()=>{});return()=>{active=false}},[src]);
 return url?<img src={url} alt="" decoding="async"/>:<span aria-hidden="true">？</span>;
}
function ScienceBuddyCollection({s}){
 const found=s.evoBook||[],youth=s.evoYouthBook||[],sports=s.evoSports||[];
 const adultList=[...Object.keys(BUDDY_EVO_ROUTES).map(route=>({species:"deforme",route})),...BUDDY_IDS.filter(id=>id!=="deforme").map(species=>({species,route:"normal"}))];
 const total=adultList.length+20+BUDDY_EVO_SPORTS.length,owned=found.length+youth.length+sports.length;
 const [detail,setDetail]=React.useState("");
 function nextBuddy(){if(window.confirm("今の相棒を図鑑に残し、次の相棒を迎えますか？ 累計満点回数、チケット、衣装、家具、仲間はそのまま残ります。"))buddyDispatch({type:"evo-next"})}
 return <section className="buddy-evo-book" aria-label="相棒のコレクション">
  <h2>相棒コレクション</h2><div className="buddy-evo-total"><b>{owned} / {total} 種類</b><span>あと {total-owned} 種類でコンプリート</span></div>
  <h3>大人の姿　{found.length} / {adultList.length}</h3>
  <p>オクポンは10系統に進化。動物などはそれぞれ1種類です。未発見の姿はひみつ。</p>
  <div className="buddy-evo-gallery">{adultList.map(({species,route},i)=>{
   const key=species+":"+route,have=found.some(f=>f.key===key),id=String(i+1).padStart(2,"0");
   const art=route!=="normal"?buddyEvoAsset("style-"+route+".webp"):null;
   const label=route==="normal"?buddyInfo(species).name:BUDDY_EVO_ROUTES[route].name;
   return <div key={key} className={"buddy-evo-card "+(have?"owned":"unknown")} aria-label={have?label:"未発見のNo."+id}>
    <div className="buddy-evo-image">{art?(have?<img src={art} alt="" loading="lazy"/>:<BuddyEvoSilhouette src={art}/>):<span className={have?"":"buddy-evo-animal-sil"}><BuddyPortrait id={species} outfit="basic" age={2}/></span>}</div>
    <b>{have?label:"？？？"}</b><small>No.{id}・{have?"発見済み":"未発見"}</small>
   </div>
  })}</div>
  {buddyEvoAdult(s)&&<button className="buddy-evo-primary" type="button" onClick={nextBuddy}>図鑑に残して次の相棒を迎える</button>}
  <h3>オクポンの途中姿　{youth.length} / 20</h3>
  <div className="buddy-evo-youth">{Array.from({length:20},(_,i)=><div key={i} className="buddy-evo-card"><div className="buddy-evo-image">{youth.includes(i)?<img src={buddyEvoAsset("youth-"+String(i+1).padStart(2,"0")+".webp")} alt="" loading="lazy"/>:<b>？</b>}</div><small>No.{i+1}</small></div>)}</div>
  <h3>オクポンのスポーツ　{sports.length} / {BUDDY_EVO_SPORTS.length}</h3><p>オクポンを育てているときに、満点チケット1枚で好きな競技を解放できます。一度解放した姿は何度でも選べます。</p>
  <div className="buddy-evo-gallery">{BUDDY_EVO_SPORTS.map(([id,name])=>{const have=sports.includes(id);return <button className="buddy-evo-card" type="button" key={id} disabled={!buddyIsOku(s)||(s.evoSport===id)||(!have&&buddyBalance(s)<1)} onClick={()=>{buddyDispatch({type:"evo-sport",id});setDetail(name+"の姿を選んだよ。すみかで見てみよう！")}}><div className="buddy-evo-image"><img src={buddyEvoAsset("sport-"+id+".webp")} alt="" loading="lazy"/></div><b>{name}</b><small>{s.evoSport===id?"着用中":have?"入手済み": "1枚で解放"}</small></button>})}</div>
  {buddyIsOku(s)&&(s.evoSport||s.outfit!=="basic"||s.partsMode)&&<button type="button" onClick={()=>{buddyDispatch({type:"evo-basic"});setDetail("進化の姿に戻しました。購入品はそのままです。")}}>進化の姿に戻る</button>}
  {detail&&<p role="status">{detail}</p>}
 </section>;
}
