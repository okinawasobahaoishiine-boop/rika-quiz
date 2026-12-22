import {createClient} from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const ORIGIN="https://okinawasobahaoishiine-boop.github.io";
const ROOT=ORIGIN+"/rika-quiz/";
const pub=Deno.env.get("RIKA_VAPID_PUBLIC_KEY")||"";
const priv=Deno.env.get("RIKA_VAPID_PRIVATE_KEY")||"";
const cron=Deno.env.get("RIKA_CRON_SECRET")||"";
const cors={"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"GET,OPTIONS","Cache-Control":"no-store"};
const json=(data:unknown,code=200)=>new Response(JSON.stringify(data),{status:code,headers:{...cors,"Content-Type":"application/json"}});
const messages:Record<string,[string,string[]]>={
 deforme:["オクポンの理科学習",["図を描け！ 今日も満点を取りにいくぞ！","情報を整理せよ！ まずは今日の5問だ。","正解の理由まで説明せよ！ さあ、始めるぞ。"]],
 real:["オクポンの理科学習",["図を描け。まずは5問、集中だ！","わかったつもりを卒業せよ！ 今日も積み重ねだ。"]],
 cat:["ねこの相棒",["今日も一緒に勉強しようにゃ！","5問だけでも進めたら、昨日より一歩前進だにゃ。"]],
 dog:["犬の相棒",["今日も待ってたよ！ 一緒に5問から始めよう。","頑張った分だけ成長だね。今日も一歩進もう！"]],
 dragon:["ドラゴンの相棒",["知識の力をためよう！ 今日も一歩進もう。","小さな挑戦が大きな成長になるぞ！"]],
 shisa:["シーサーの相棒",["今日も一緒に理科を楽しもうさ！","ゆっくりでも大丈夫。まず1問から！"]],
 robot:["ロボットの相棒",["学習モード起動！ まずは5問です。","昨日より少し知識を増やしましょう。"]]
};
export function safeEndpoint(s:string){
 try{
  const u=new URL(s),h=u.hostname.toLowerCase();
  return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&
   (h==="fcm.googleapis.com"||h==="updates.push.services.mozilla.com"||
    h.endsWith(".push.apple.com")||h.endsWith(".notify.windows.com")||h.endsWith(".wns.windows.com"));
 }catch{return false;}
}
const same=(a:string,b:string)=>a.length===b.length&&a.length>=32&&[...a].reduce((v,x,i)=>v|(x.charCodeAt(0)^b.charCodeAt(i)),0)===0;
Deno.serve(async req=>{
 const url=new URL(req.url);
 if(req.method==="OPTIONS")return new Response(null,{headers:cors});
 if(req.method==="GET"&&url.searchParams.get("action")==="public_key"){
  if(!pub||!priv||!cron)return json({error:"not configured"},503);
  return json({publicKey:pub});
 }
 if(req.method!=="POST"||!same(req.headers.get("x-rika-cron-secret")||"",cron))return json({error:"not authorized"},403);
 if(!pub||!priv)return json({error:"not configured"},503);
 const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
 webpush.setVapidDetails(ROOT,pub,priv);
 const {data,error}=await db.rpc("rika_claim_reminders");
 if(error)return json({error:"database unavailable"},503);
 let sent=0,expired=0,skipped=0,failed=0;
 // Limited concurrency: each send has a timeout; no endpoint or student data in logs.
 const rows=data||[];
 for(let i=0;i<rows.length;i+=10)await Promise.all(rows.slice(i,i+10).map(async r=>{
  if(!safeEndpoint(r.endpoint)){skipped++;return;}
  const {data:current,error:lookup}=await db.from("rika_study_reminders").select("enabled,endpoint").eq("user_id",r.user_id).maybeSingle();
  if(lookup||!current?.enabled||current.endpoint!==r.endpoint){skipped++;return;}
  const [title,options]=messages[r.pet]||messages.deforme;
  if(!["evening","night"].includes(r.slot)){skipped++;return;}
  const night=["寝る前に、今日の大切なポイントを1つだけ思い出そう。","今日もおつかれさま。短く復習して、しっかり休もう。"];
  const choices=r.slot==="night"?night:options;
  try{
   await webpush.sendNotification({endpoint:r.endpoint,keys:{p256dh:r.p256dh,auth:r.auth}},JSON.stringify({title,body:choices[Math.floor(Math.random()*choices.length)]}),{TTL:300,urgency:"normal",timeout:10000});
   sent++;
  }catch(e){
   const status=(e as {statusCode?:number})?.statusCode;
   if(status===404||status===410){await db.from("rika_study_reminders").update({enabled:false}).eq("user_id",r.user_id).eq("endpoint",r.endpoint);expired++;}
   else failed++;
  }
 }));
 return json({sent,expired,failed,skipped});
});
