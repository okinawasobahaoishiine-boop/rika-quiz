import {createClient} from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const ROOT="https://okinawasobahaoishiine-boop.github.io/rika-quiz/";
const pub=Deno.env.get("RIKA_VAPID_PUBLIC_KEY")||"",priv=Deno.env.get("RIKA_VAPID_PRIVATE_KEY")||"",cron=Deno.env.get("RIKA_CRON_SECRET")||"";
const same=(a:string,b:string)=>a.length===b.length&&a.length>=32&&[...a].reduce((v,x,i)=>v|(x.charCodeAt(0)^b.charCodeAt(i)),0)===0;
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
export function safeEndpoint(s:string){
 try{const u=new URL(s),h=u.hostname.toLowerCase();return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&
 (h==="fcm.googleapis.com"||h==="updates.push.services.mozilla.com"||h.endsWith(".push.apple.com")||h.endsWith(".notify.windows.com")||h.endsWith(".wns.windows.com"));}
 catch{return false;}
}
Deno.serve(async req=>{
 if(req.method!=="POST"||!same(req.headers.get("x-rika-cron-secret")||"",cron))return json({error:"not authorized"},403);
 if(!pub||!priv)return json({error:"not configured"},503);
 const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
 webpush.setVapidDetails(ROOT,pub,priv);
 const {data,error}=await db.rpc("rika_claim_class_pushes");if(error)return json({error:"database unavailable"},503);
 const rows=data||[];let sent=0,failed=0,skipped=0;
 for(let i=0;i<rows.length;i+=10)await Promise.all(rows.slice(i,i+10).map(async r=>{
  const finish=(result:string)=>db.rpc("rika_class_push_complete",{p_notice:r.notice_id,p_student:r.user_id,p_claim:r.claim_token,p_result:result});
  if(!safeEndpoint(r.endpoint)){await finish("skipped");skipped++;return;}
  const {data:current,error:lookup}=await db.rpc("rika_class_push_still_current",{p_notice:r.notice_id,p_student:r.user_id,p_claim:r.claim_token,p_endpoint:r.endpoint,p_token:r.consent_token});
  if(lookup){await finish("retry");failed++;return;}
  const remaining=Math.floor((Date.parse(r.popup_until)-Date.now())/1000);
  if(current!==true||!Number.isFinite(remaining)||remaining<=0){await finish("skipped");skipped++;return;}
  try{
   await webpush.sendNotification({endpoint:r.endpoint,keys:{p256dh:r.p256dh,auth:r.auth}},JSON.stringify({kind:"rika-class-notice",id:r.notice_id,body:r.popup_text,expires:r.popup_until,binding:r.consent_token}),{TTL:Math.min(remaining,300),urgency:"normal",timeout:10000});
   const result=await finish("sent");if(result.error||result.data!==true)failed++;else sent++;
  }catch(e){
   const status=(e as {statusCode?:number})?.statusCode;
   await finish(status===404||status===410?"expired":"retry");failed++;
  }
 }));
 return json({sent,failed,skipped});
});
