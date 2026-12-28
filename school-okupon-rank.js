(function(root){
  "use strict";
  const SCORE_MAX=1e9, validScore=n=>Number.isSafeInteger(n)&&n>=4&&n<=SCORE_MAX&&n%4===0;
  const validId=id=>typeof id==="string"&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id);
  const positiveOrZero=n=>Number.isSafeInteger(n)&&n>=0&&n<=SCORE_MAX&&n%4===0;
  const normalizeStatus=s=>{
    if(!s||!["student","teacher","unavailable"].includes(s.role))throw Error("学校ランキングの応答を確認できません。");
    if(s.role==="unavailable")return {role:s.role};
    if(!positiveOrZero(s.best))throw Error("記録を確認できません。");
    if(s.role==="student"&&(!["中1","中2","中3"].includes(s.grade)||!["anonymous","registered","custom"].includes(s.mode)))throw Error("登録情報を確認できません。");
    return s;
  };
  const asError=r=>{const e=new Error("学校ランキングに接続できません。");e.code=r?.code||"network";return e};
  async function open(client,onChanged=()=>{}){
    if(!client)return {kind:"preview"};
    let session=await client.auth.getSession();
    const id=session?.data?.session?.user?.id;
    if(session.error||!validId(id))return {kind:"login"};
    let verified=await client.auth.getUser();
    if(verified.error||verified?.data?.user?.id!==id)return {kind:"login"};
    let active=true;
    client.auth.onAuthStateChange((event,newSession)=>{
      if(active&&newSession?.user?.id!==id){active=false;onChanged();}
    });
    async function rpc(name,args={}){
      if(!active)throw Error("ログインが変更されました。開き直してください。");
      const current=await client.auth.getSession();
      if(current.error||current?.data?.session?.user?.id!==id){
        active=false;onChanged();throw Error("ログインが変更されました。開き直してください。");
      }
      // RPC checks auth.uid() equals this binding even if the client auth token
      // switches in the narrow interval between getSession() and the request.
      const r=await client.rpc(name,{...args,p_expected_user:id});
      if(!active)throw Error("ログインが変更されました。");
      if(r.error)throw asError(r.error);
      return r.data;
    }
    const status=normalizeStatus(await rpc("school_okupon_status"));
    if(status.role==="unavailable")return {kind:"not-enrolled"};
    const key=(name)=>"schoolOkupon:v1:"+id+":"+name;
    const connection={kind:"ready",status,key,
      isActive:()=>active,
      async submit(score){
        if(!validScore(score))throw Error("スコアの範囲が正しくありません。");
        const r=await rpc("school_okupon_submit_score",{p_score:score});
        if(!positiveOrZero(r?.best)||r.best<score)throw Error("最高点の確認に失敗しました。");
        return r;
      },
      async setDisplay(mode,alias){
        if(status.role!=="student"||!["anonymous","registered","custom"].includes(mode))throw Error("生徒のみ表示名を設定できます。");
        let p=null;
        if(mode==="custom"){
          p=String(alias||"").trim();
          if(!p||[...p].length>24||/[\x00-\x1f\x7f@]|https?:|www\.|\d{7,}|先生|教師|管理者|運営/i.test(p))throw Error("本名・連絡先・先生と誤解される名前は使わず、24文字以内にしてください。");
        }
        const r=await rpc("school_okupon_set_display",{p_mode:mode,p_alias:p});
        if(!r||r.mode!==mode||r.prompt_seen!==true)throw Error("表示名の変更を確認できません。");
        return r;
      },
      async rank(scope){
        if(status.role==="student"&&!["own","all"].includes(scope))throw Error("表示範囲が正しくありません。");
        if(status.role==="teacher"&&!["all","中1","中2","中3"].includes(scope))throw Error("表示範囲が正しくありません。");
        const r=await rpc("school_okupon_rank",{p_scope:scope});
        if(!r||!Array.isArray(r.top)||!Number.isSafeInteger(r.players)||r.players<0||r.top.length>50)throw Error("順位の応答が正しくありません。");
        return r;
      },
      async teacherList(grade){
        if(status.role!=="teacher")throw Error("先生のみ閲覧できます。");
        if(!["all","中1","中2","中3"].includes(grade))throw Error("学年の範囲が正しくありません。");
        const r=await rpc("school_okupon_teacher_list",{p_grade:grade});
        if(!r||!Array.isArray(r.people))throw Error("一覧を取得できませんでした。");
        return r;
      },
      async teacherAdd(studentId){
        if(status.role!=="teacher"||!validId(studentId)||studentId===id)throw Error("先生用の登録確認が必要です。");
        const r=await rpc("school_okupon_teacher_add",{p_student_id:studentId});
        if(r?.enrolled!==true)throw Error("追加を確認できませんでした。");
        return r;
      }
    };
    return connection;
  }
  root.SchoolOkuponRanking=Object.freeze({open,validScore,positiveOrZero});
})(globalThis);
