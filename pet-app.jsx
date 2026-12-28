function StudyLog({records,grade,setGrade,streak,onPractice,onChoose,home}){
 const fields=assessmentStats(records,grade),slots=fields.flatMap(f=>f.slots)
 const tested=slots.filter(s=>s.record).sort((a,b)=>b.record.id-a.record.id)
 const next=tested.filter(s=>s.score<s.total).sort((a,b)=>a.accuracy-b.accuracy)[0]
 const rows=chronologicalRecords(records).filter(r=>grade==="全学年"||r.grade===grade||(r.unitScores||[]).some(s=>String(s.unit).startsWith(grade)))
 const [limit,more]=useState(4)
 const latest=rows[0],buddy=useBuddyState()
 const result=latest&&tested.find(s=>s.record===latest)
 const same=result?rows.filter(r=>!assessmentReason(r,result.unit)).slice(0,5).map(r=>r.unitScores.find(s=>s.unit===result.unit).score).reverse():[]
 const delta=same.length>1?same.at(-1)-same.at(-2):null
 const title=r=>r.activityType==="daily"?"今日の5問":r.focusTopic||r.unit||r.unitScores?.[0]?.unit||r.activityType||"学習"
 const mode=r=>r.isRetry?"復習":historyKind(r)==="test"?"テスト":historyKind(r)==="practice"?"練習":"過去の記録"
 const pct=latest&&latest.total>0?displayAssessmentPercent(latest.score/latest.total*100):null
 return <div className="logbook">
 <header><h1>学習記録</h1><span>連続 <b>{streak.current}日</b>　最長 {streak.best}日</span></header>
 <div className="log-tabs" role="group" aria-label="表示する学年">{analysisGrades.map(g=><button key={g} aria-pressed={grade===g} onClick={()=>setGrade(g)}>{g}</button>)}</div>
 <div className="log-overview"><section className="log-hero" aria-live="polite">
 {latest?<><div className="log-score">
 {pct!==null&&<div className="log-ring" style={{"--p":pct+"%"}}><strong>{pct}<small>%</small></strong></div>}
 <div><span>直近の{mode(latest)}　<time>{recordDate(latest)}</time></span><h2>{title(latest)}</h2>
 <b>{latest.total}問中 {latest.score}問正解</b></div></div>
 {delta!==null&&<div className="log-change"><div>同じテストの正解数<strong>{delta===0?"前回と同じ":delta>0?"前回より "+delta+" 問アップ！":"前回より "+Math.abs(delta)+" 問少なめ"}</strong></div>
 <div className="log-graph" aria-label="古い順の正解数">{same.map((v,i)=><div key={i}>{v}<i style={{height:Math.max(3,v/result.total*30)}}/></div>)}</div></div>}</>:<><h2>{grade==="全学年"?"最初の記録を作ろう":grade+"の記録はこれから"}</h2><p>練習やテストを終えると、ここに結果が残るよ。</p></>}
 </section>
 <div className="log-next"><BuddyAdvicePortrait state={buddy}/><div><span>{next?"次のおすすめ":tested.length?"最新テストはすべて満点！":"まずは一問一答"}</span><strong>{next?next.unit+" を復習しよう":"問題を選んでみよう"}</strong></div>
 <button onClick={()=>next?onPractice({unit:next.unit}):onChoose()}>{next?"練習へ":"問題へ"} →</button></div></div>
 <section className="log-box"><h2>分野別のテスト結果</h2>
 <p>一問一答の最新の完了テスト。未受験は「—」</p>
 {fields.map(f=><div key={f.field} className="log-field">
 <b>{f.field}</b><div>{f.slots.map(s=><span key={s.unit}><small>{grade==="全学年"?s.unit.slice(0,2):""}{s.unit.slice(-1)}</small><strong>{s.record?displayAssessmentPercent(s.accuracy)+"%":"—"}</strong><i><i style={{width:s.accuracy+"%"}}/></i></span>)}</div></div>)}
 <details><summary>レーダーと評価の内訳を見る</summary><Radar items={fields} grade={grade}/></details></section>
 {rows.length>0&&<section className="log-box"><h2>最近の学習</h2>{rows.slice(0,limit).map(r=><div className="log-item" key={r.id}><div><small>{recordDate(r)}　{mode(r)}　{tm(r.timeSeconds)}</small><b>{title(r)}</b></div><strong>{r.score} / {r.total} 問</strong></div>)}
 {rows.length>limit&&<button onClick={()=>more(limit+5)}>さらに表示（残り{rows.length-limit}件）</button>}</section>}
 <LearningHistory records={records} grade={grade}/>
 <HomeLinks home={home}/>
 </div>
}

function BackupCard({cloudUser}) {
  const [password,setPassword] = useState(""), [again,setAgain] = useState(""),
    [file,setFile] = useState(null), [restorePassword,setRestorePassword] = useState(""),
    [report,setReport] = useState(null), [busy,setBusy] = useState(false),
    [message,setMessage] = useState(""), [failed,setFailed] = useState(false);
  const working=React.useRef(false);
  const scope=SCIENCE_IS_PREVIEW?"preview":"production";
  const [confirmed,setConfirmed]=useState(false);
  const dismiss=()=>{RikaSecureBackup.cancel(report);setReport(null);setConfirmed(false)};
  const getAccount=async()=>{
    if(SCIENCE_IS_PREVIEW)return "preview-local-fixture";
    if(!sb||!cloudUser?.id)throw new Error("登録済みアカウントを確認できません。先生に相談してください。");
    const {data,error}=await sb.auth.getSession();
    if(error||data?.session?.user?.id!==cloudUser.id)throw new Error("登録済みアカウントを確認できません。先生に相談してください。");
    return cloudUser.id;
  };
  const notify=(text,error=false)=>{setMessage(text);setFailed(error)};
  const execute=async work=>{
    if(working.current)return;
    working.current=true;setBusy(true);dismiss();
    try{await work()}catch(error){notify(error?.message||"処理できませんでした。既存の記録は変更していません。",true)}
    finally{setPassword("");setAgain("");setRestorePassword("");working.current=false;setBusy(false)}
  };
  return (
    <Box className="backup-card">
      <h2 className="text-lg font-bold">学習・ペットのバックアップ</h2>
      <p className="text-sm text-slate-600">学習履歴・連続学習・ベストタイムと、ペット・図鑑・チケット等の控えを、自分で決めたパスワードで暗号化して保存します。</p>
      <div className="rounded-xl border p-3 text-sm">
        <b>使い方</b>
        <p>① 自分でパスワードを決めて2回入力 → 保存を押す。</p>
        <p>② ダウンロードしたファイルとパスワードは別々に安全に保管する。サイトへのアップロードは不要。</p>
        <p>③ 同じ登録済み生徒・端末・アカウントでファイルを選び、保存時のパスワードを入力する。</p>
        <p>④ 内容を確認し、同意して復元する。履歴は追加のみ、既存のペット等は上書きしない。</p>
        <p>端末変更・ブラウザ初期化・アカウント変更は先生へ相談。クラウド成績は別管理です。</p>
      </div>
      <p className="text-sm font-bold text-amber-800">パスワードを忘れるとファイルを開けません。ログイン用とは別の長く推測されにくいパスワードを使い、ファイルとは別に安全に管理してください。</p>
      <label className="block text-sm font-bold">保存用パスワード（12文字以上）
        <input type="password" autoComplete="new-password" maxLength={256} value={password}
          disabled={busy} onChange={e=>{setPassword(e.target.value);dismiss()}} className="w-full rounded-xl border px-3 py-2" />
      </label>
      <label className="block text-sm font-bold">確認のため再入力
        <input type="password" autoComplete="new-password" maxLength={256} value={again}
          disabled={busy} onChange={e=>{setAgain(e.target.value);dismiss()}} className="w-full rounded-xl border px-3 py-2" />
      </label>
      <Btn disabled={busy||!password||!again} onClick={()=>execute(async()=>{
        if(password!==again)throw new Error("確認用パスワードが一致しません。");
        notify("端末内で暗号化しています…");
        await exportLearningBackup(password,await getAccount());
        notify("暗号化ファイルのダウンロードを開始しました。保存先をご確認ください。");
      })}>パスワード付きバックアップを保存</Btn>
      <hr/>
      <h3 className="font-bold">復元する（確認してから）</h3>
      <p className="text-xs text-slate-600">同じ端末・生徒のファイルのみ内容を確認できます。認証情報、テスト回数の管理情報、クラウドの成績は移行されません。追加できる履歴・未設定項目だけを復元します。復元した履歴はこの端末だけに保存し、既存のクラウド成績は変更しません。端末変更は先生に相談してください。</p>
      <label className="block text-sm font-bold">暗号化ファイル
        <input type="file" accept=".rikabak,application/json" disabled={busy} onChange={e=>{
          setFile(e.target.files?.[0]||null);dismiss();setRestorePassword("");notify("");
        }} className="w-full rounded-xl border px-3 py-2" />
      </label>
      <label className="block text-sm font-bold">保存したときのパスワード
        <input type="password" autoComplete="off" maxLength={256} value={restorePassword} disabled={busy}
          onChange={e=>{setRestorePassword(e.target.value);dismiss()}} className="w-full rounded-xl border px-3 py-2" />
      </label>
      <Btn disabled={busy||!file||!restorePassword} onClick={()=>execute(async()=>{
        if(file.size>RikaSecureBackup.maxFile)throw new Error("ファイルのサイズが大きすぎます。");
        notify("端末内で復元内容を確認しています…");
        const result=await RikaSecureBackup.preview(localStorage,scienceStorageKey,scope,await file.text(),restorePassword,await getAccount());
        setReport(result);notify("内容確認のみ完了しました。既存の記録は変更していません。");
      })}>復元内容を確認</Btn>
      {report&&<div className="rounded-xl border p-3 mt-2" aria-label="復元内容の確認結果">
        <b>保存日時：{new Date(report.createdAt).toLocaleString("ja-JP")}</b>
        <p>現在の学習履歴：{report.records.existing}件 / ファイル：{report.records.incoming}件</p>
        <p>同じ記録：{report.records.identical}件 / 追加候補：{report.records.added}件</p>
        <p>ペット：{report.pet}</p><p>連続学習：{report.streak}</p><p>ベストタイム：{report.best}</p>
        <p className="text-sm font-bold text-amber-800">既存の記録とペットは上書きしません。</p>
        {report.writeAllowed&&<label className="block"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/> 内容を確認し、追加・未設定項目だけ復元する</label>}
        <Btn disabled={busy||!report.writeAllowed||!confirmed} onClick={async()=>{
          if(working.current)return;working.current=true;setBusy(true);
          try{await RikaSecureBackup.restore(report,localStorage,scienceStorageKey,scope,await getAccount());notify("復元しました。画面を再読み込みします。");window.location.reload()}
          catch(error){notify(error?.message||"復元できませんでした。",true);dismiss()}
          finally{working.current=false;setBusy(false)}
        }}>確認して復元</Btn>
        <Btn disabled={busy} onClick={()=>{dismiss();notify("確認を閉じました。記録は変更していません。")}}>キャンセル</Btn>
      </div>}
      {message&&<p role={failed?"alert":"status"} className={failed?"font-bold text-red-700":"text-sm text-sky-700"}>{message}</p>}
      <p className="text-xs text-slate-500">旧形式の暗号化されていないバックアップは取り込めません。大切に保管し、先生へ相談してください。</p>
    </Box>
  );
}

function SolveModeOptions({ solveMode, setSolveMode, compact = false }) {
  return (
    <div className={compact ? "inline-solve-mode" : ""}>
      <b>解き方</b>
      {compact && <p className="inline-assessment-note">テストモードは成績に反映されます。</p>}
      <div className="solve-mode-options" role="group" aria-label="解き方">
        {["練習モード", "テストモード"].map((mode) => (
          <Btn key={mode} kind={solveMode === mode ? "main" : ""} aria-pressed={solveMode === mode} onClick={() => setSolveMode(mode)}>
            {mode}
          </Btn>
        ))}
      </div>
      <p className={compact ? "inline-mode-help" : "mt-2 text-xs text-slate-500"}>
        {compact
          ? solveMode === "練習モード" ? "1問ずつ正誤と解説を確認します。" : "最後にまとめて正誤と結果を確認します。"
          : solveMode === "練習モード"
            ? "同じ選択肢を2回タップして回答。正解は1秒後に次へ（この1秒は時間に含みません）。間違いは解説を見てタップ。点数は最初に確定した回答で決まります。"
            : "同じ選択肢を2回タップして回答すると次へ。最後まで解いてからまとめて正誤と結果を表示します。"}
      </p>
    </div>
  );
}

function TestQuotaNotice({ quota }) {
  if (!quota?.eligible) return null;
  return <div className="test-quota-note" role="status">
    {quota.error ? <p>{quota.error}</p> : quota.resumable ? <><strong>開始済みのテストを再開します</strong><p>回数は追加されません。</p></> : <>
      <strong>テスト：本日あと{quota.remaining}回</strong>
      <p>{quota.blocked ? "本日2回受験済み。練習は利用できます。0時リセット。" : "開始時に消費。中断も1回。0時リセット。"}</p>
    </>}
  </div>;
}

function OneAnswerCatalog({
  onBuzz,
  grade,
  setGrade,
  field,
  setField,
  level,
  setLevel,
  solveMode,
  testQuota,
  setSolveMode,
  unitRecs,
  order,
  setOrder,
  begin,
}) {
  const selectedGrade = recordGrades.includes(grade) ? grade : "中1";
  const available = data.filter(
    (q) => q.grade === selectedGrade && q.field === field && q.level === level,
  );
  const count = (f, l) =>
    data.filter((q) => q.grade === selectedGrade && q.field === f && q.level === l).length;
  const pickerRef = React.useRef(null);
  React.useEffect(() => {
    if (!available.length) return;
    let settledFrame;
    const frame = requestAnimationFrame(() => { settledFrame = requestAnimationFrame(() => {
      const card = pickerRef.current?.querySelector(".subject-card.is-selected");
      const actions = card?.querySelector(".subject-actions");
      const start = card?.querySelector(".one-answer-start");
      if (!actions || !start) return;
      const top = actions.getBoundingClientRect().top;
      const end = start.getBoundingClientRect().bottom;
      const bottom = document.querySelector(".science-bottom-nav")?.getBoundingClientRect().top || innerHeight;
      if (end > bottom - 12) {
        window.scrollBy({ top: end - bottom + 12, behavior: "instant" });
      } else if (top < 12) {
        window.scrollBy({ top: Math.max(top - 12, end - bottom + 12), behavior: "instant" });
      }
    }); });
    return () => {cancelAnimationFrame(frame);if(settledFrame)cancelAnimationFrame(settledFrame);};
  }, [selectedGrade, field, level, solveMode]);
  return (
    <div className="unit-picker" ref={pickerRef}>
      <Btn className="buzz-entry-link" onClick={onBuzz}>早押し一問一答で練習 <small>※テスト版・調整中</small></Btn>
      <section>
        <h3>1. 学年を選ぶ</h3>
        <div className="grade-tabs" role="group" aria-label="学年">
          {recordGrades.map((g) => (
            <Btn
              key={g}
              kind={selectedGrade === g ? "main" : ""}
              aria-pressed={selectedGrade === g}
              onClick={() => {
                setGrade(g);
                setField("");
                setLevel("");
              }}
            >
              {g}
            </Btn>
          ))}
        </div>
      </section>
      <section>
        <h3>2. 分野と問題を選ぶ</h3>
        <p className="unit-picker-hint">A問題かB問題を選ぶと、その下に解き方とスタートが表示されます。</p>
        <div className="subject-grid">
          {fieldNames.map((f, index) => (
            <div key={f} className={`subject-card ${field === f ? "is-selected" : ""}`}>
              <div className="subject-heading">
                <span className="subject-icon" aria-hidden="true">
                  {["🌱", "🧪", "💡", "🌏"][index]}
                </span>
                <div>
                  <h4>{f}</h4>
                  <p>{det(`${selectedGrade}${f}`)}</p>
                </div>
              </div>
              <div className="subject-actions">
                {levels.map((l) => {
                  const n = count(f, l),
                    selected = field === f && level === l;
                  return (
                    <Btn
                      key={l}
                      disabled={!n}
                      kind={selected ? "main" : ""}
                      aria-pressed={selected}
                      onClick={() => {
                        setGrade(selectedGrade);
                        setField(f);
                        setLevel(l);
                      }}
                    >
                      {l}問題 <span className="question-count">{n}問</span>
                      {selected && <span className="sr-only"> 選択中</span>}
                    </Btn>
                  );
                })}
              </div>
              {field === f && available.length > 0 && (
                <section className="selection-summary inline-start-panel" aria-label="選んだ問題の解き方とスタート">
                  <header aria-live="polite">
                    <h3>{selectedGrade}・{field}・{level}問題</h3>
                    <p>{available.length}問に取り組みます</p>
                  </header>
                  <SolveModeOptions solveMode={solveMode} setSolveMode={setSolveMode} compact />
                  <TestQuotaNotice quota={testQuota} />
                  <details className="inline-order-options">
                    <summary>出題順：{order === "number" ? "問題番号順" : "ランダム"} <span>変更</span></summary>
                    <B items={["問題番号順", "ランダム"]} value={order === "number" ? "問題番号順" : "ランダム"} set={(value) => setOrder(value === "問題番号順" ? "number" : "random")} />
                  </details>
                  <Btn className="one-answer-start" onClick={begin} disabled={solveMode==="テストモード" && testQuota?.blocked} kind="main">{solveMode==="テストモード" && testQuota?.blocked ? "今日はこのテストを受験できません" : "この内容でスタート"}</Btn>
                  {unitRecs.length > 0 && (
                    <details className="inline-unit-records">
                      <summary>この単元の学習記録を見る</summary>
                      <Row records={unitRecs} />
                    </details>
                  )}
                </section>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}

const { useEffect, useMemo, useState } = React;
function B({ items, value, set }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((x) => (
        <button
          key={x}
          onClick={() => set(x)}
          aria-pressed={value === x}
          className={`rounded-xl px-4 py-2 border font-bold ${value === x ? "bg-slate-900 text-white" : "bg-white"}`}
        >
          {x}
        </button>
      ))}
    </div>
  );
}
function Row({ records }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
      {records.map((r, i) => (
        <div
          key={r.id}
          className={`rounded-xl border px-2 py-2 text-center text-xs font-bold ${cls(r.accuracy)}`}
        >
          <div className="text-[11px] leading-tight opacity-80">
            {recordDate(r) || `${i + 1}回`}
          </div>
          <div className="mt-1">{lab(r.score, r.total)}</div>
          {typeof r.timeSeconds === "number" && (
            <div className="text-[10px] mt-1">{tm(r.timeSeconds)}</div>
          )}
        </div>
      ))}
    </div>
  );
}
function Notices({ grade }) {
  const items = grade === "全学年" ? recordGrades : grade ? [grade] : [];
  return (
    <Box>
      <b>伝達事項</b>
      <div className="space-y-2">
        {items.map((g) => (
          <div key={g} className="rounded-xl border bg-slate-50 p-3 text-left">
            <div className="text-xs font-bold text-slate-500">{g}</div>
            <div className="font-bold">{gradeNotices[g] || "伝達事項はありません。"}</div>
          </div>
        ))}
      </div>
    </Box>
  );
}
function RikaUpcomingFeatures(){
 return <section className="review-alert-card" aria-label="今後追加予定の機能"><h2>今後追加予定の機能</h2><ul className="upcoming-rika-list"><li><b>早押しリアルタイム対戦</b><small>先着判定の基盤をテスト済み。通信対戦は今後追加予定です。</small></li><li><b>匿名ランキング</b><small>学年別・単元別の速さなどを比較できるランキングを検討中。</small></li><li><b>用語の定義を説明する練習</b><small>理科の用語を、自分の言葉で説明する記述練習を追加予定。</small></li><li><b>ペットの動き・着せ替えの強化</b><small>自然な動きと衣服の組み合わせを試作・検証中。</small></li></ul><p className="review-alert-small">追加予定の機能はまだ遊べません。時期は未定です。</p></section>;
}
function Catalog({
  onBuzz,
  quizType,
  setQuizType,
  solveMode,
  testQuota,
  setSolveMode,
  grade,
  setGrade,
  field,
  setField,
  level,
  setLevel,
  descLevels,
  setDescLevels,
  unit,
  unitRecs,
  order,
  setOrder,
  begin,
}) {
  const count = (g, f, l) =>
    data.filter((q) => q.grade === g && q.field === f && q.level === l).length;
  const descGrade = grade || "中1",
    descFields = descriptiveFieldsFor(descGrade),
    descField = field && descFields.includes(field) ? field : "",
    descCats = descField ? descriptiveCategoriesFor(descGrade, descField) : [];
  const descCount = (c) =>
      data.filter((q) => q.grade === descGrade && q.field === descField && q.level === c).length,
    selectedDesc = data.filter(
      (q) => q.grade === descGrade && q.field === descField && descLevels.includes(q.level),
    ).length;
  const allDescOn = !!descCats.length && descCats.every((c) => descLevels.includes(c)),
    toggleDesc = (c) =>
      setDescLevels(
        descLevels.includes(c) ? descLevels.filter((x) => x !== c) : [...descLevels, c],
      ),
    toggleAllDesc = () => setDescLevels(allDescOn ? [] : [...descCats]);
  const practiceGrade = grade || "中1",
    practiceFields = practiceFieldsFor(practiceGrade),
    practiceField = field && practiceFields.includes(field) ? field : "",
    practiceCats = practiceField ? practiceCategoriesFor(practiceGrade, practiceField) : [];
  const practiceCount = (c) =>
      practiceData.filter(
        (q) => q.grade === practiceGrade && q.field === practiceField && q.level === c,
      ).length,
    selectedPractice = practiceData.filter(
      (q) => q.grade === practiceGrade && q.field === practiceField && q.level === level,
    ).length;
  const allPracticeOn = !!practiceCats.length && practiceCats.every((c) => c === level),
    togglePractice = (c) => setLevel(level === c ? "" : c),
    toggleAllPractice = () => setLevel(allPracticeOn ? "" : practiceCats[0] || "");
  return (
    <Box>
      <div id="questions" className="scroll-mt-4">
        <b>問題を選ぶ</b>
        <p className="text-xs text-slate-500">
          {quizType === "一問一答" ? "問題を選び、その下で解き方を決めて始めます。" : "学年・分野と解き方を選んで始めます。"}
        </p>
      </div>
      {quizType !== "一問一答" && <SolveModeOptions solveMode={solveMode} setSolveMode={setSolveMode} />}
      {quizType === "一問一答" ? (
        <OneAnswerCatalog
          {...{
            onBuzz,
            grade,
            setGrade,
            field,
            setField,
            level,
            setLevel,
            solveMode,
            testQuota,
            setSolveMode,
            unitRecs,
            order,
            setOrder,
            begin,
          }}
        />
      ) : quizType === "記述対策" ? (
        <div className="rounded-2xl border border-amber-800/20 bg-white/70 p-3 text-left space-y-3 shadow-sm">
          <div>
            <div className="text-lg font-black text-amber-700">考察問題（選択式） <small className="text-xs">※テスト版・調整中</small></div>
            <div className="text-xs text-slate-500">
              学年・分野を選択するとその分野の全問が選ばれます。必要に応じて小単元で絞れます。
            </div>
          </div>
          <div>
            <b>学年</b>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {descriptiveGrades.map((g) => (
                <Btn
                  key={g}
                  kind={descGrade === g ? "main" : ""}
                  onClick={() => {
                    setGrade(g);
                    setField("");
                    setLevel("");
                    setDescLevels([]);
                  }}
                >
                  {g}
                </Btn>
              ))}
            </div>
          </div>
          <div>
            <b>分野（全問演習）</b>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              {descFields.map((f) => (
                <Btn
                  key={f}
                  kind={descField === f ? "main" : ""}
                  onClick={() => {
                    setField(f);
                    setDescLevels([...descriptiveCategoriesFor(descGrade,f)]);
                  }}
                >
                  {f} <span className="text-xs">{data.filter(q=>q.grade===descGrade&&q.field===f&&descriptiveCategoriesFor(descGrade,f).includes(q.level)).length}問</span>
                </Btn>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={toggleAllDesc}
              disabled={!descField}
              className={`rounded-xl border px-3 py-3 text-left text-sm font-bold ${allDescOn ? "bg-gradient-to-br from-indigo-950 via-violet-950 to-amber-900 text-amber-50 border-amber-400/70" : "bg-white/95 border-amber-800/20"}`}
            >
              <div>全問を選択</div>
              <div className="text-xs font-normal">
                {descField
                  ? data.filter((q) => q.grade === descGrade && q.field === descField && descCats.includes(q.level)).length
                  : 0}
                問
              </div>
            </button>
            {descCats.map((c) => {
              const on = descLevels.includes(c),
                n = descCount(c);
              return (
                <button
                  key={c}
                  onClick={() => toggleDesc(c)}
                  className={`rounded-xl border px-3 py-3 text-left text-sm font-bold ${on ? "bg-gradient-to-br from-indigo-950 via-violet-950 to-amber-900 text-amber-50 border-amber-400/70" : "bg-white/95 border-amber-800/20"}`}
                >
                  <div>{c}</div>
                  <div className="text-xs font-normal">{n}問</div>
                </button>
              );
            })}
          </div>
          <div className="choice-panel open">
            <div className="choice-panel-inner">
              <div className="choice-panel-surface rounded-2xl border border-amber-800/20 bg-amber-50/70 p-3 text-center space-y-3">
                <div>
                  <b>選択中：{selectedDesc}問</b>
                  <div className="text-xs text-slate-500">
                    {descField
                      ? descLevels.length
                        ? `${descField} / ${descLevels.join(" / ")}`
                        : `${descField}の小単元を選んでください`
                      : "主要4単元を選んでください"}
                  </div>
                </div>
                <div>
                  <b>出題順</b>
                  <div className="grid grid-cols-2 gap-2">
                    <Btn kind={order === "number" ? "main" : ""} onClick={() => setOrder("number")}>
                      問題番号順
                    </Btn>
                    <Btn kind={order === "random" ? "main" : ""} onClick={() => setOrder("random")}>
                      ランダム
                    </Btn>
                  </div>
                </div>
                <Btn onClick={begin} disabled={!selectedDesc} kind="main">
                  📘 スタート
                </Btn>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-800/20 bg-white/70 p-3 text-left space-y-3 shadow-sm">
          <div>
            <div className="text-lg font-black text-amber-700">練習</div>
            <div className="text-xs text-slate-500">
              小単元ごとに、似た選択肢から考えて選ぶ問題です。
            </div>
          </div>
          <div>
            <b>学年</b>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {practiceGrades.map((g) => (
                <Btn
                  key={g}
                  kind={practiceGrade === g ? "main" : ""}
                  onClick={() => {
                    setGrade(g);
                    setField("");
                    setLevel("");
                  }}
                >
                  {g}
                </Btn>
              ))}
            </div>
          </div>
          <div>
            <b>主要4単元</b>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              {practiceFields.map((f) => (
                <Btn
                  key={f}
                  kind={practiceField === f ? "main" : ""}
                  onClick={() => {
                    setField(f);
                    setLevel("");
                  }}
                >
                  {f}
                </Btn>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={toggleAllPractice}
              disabled={!practiceField}
              className={`rounded-xl border px-3 py-3 text-left text-sm font-bold ${allPracticeOn ? "bg-gradient-to-br from-indigo-950 via-violet-950 to-amber-900 text-amber-50 border-amber-400/70" : "bg-white/95 border-amber-800/20"}`}
            >
              <div>最初の小単元を選ぶ</div>
              <div className="text-xs font-normal">
                {practiceCats[0] ? practiceCount(practiceCats[0]) : 0}問
              </div>
            </button>
            {practiceCats.map((c) => {
              const on = level === c,
                n = practiceCount(c);
              return (
                <button
                  key={c}
                  onClick={() => togglePractice(c)}
                  className={`rounded-xl border px-3 py-3 text-left text-sm font-bold ${on ? "bg-gradient-to-br from-indigo-950 via-violet-950 to-amber-900 text-amber-50 border-amber-400/70" : "bg-white/95 border-amber-800/20"}`}
                >
                  <div>{c}</div>
                  <div className="text-xs font-normal">{n}問</div>
                </button>
              );
            })}
          </div>
          <div className="choice-panel open">
            <div className="choice-panel-inner">
              <div className="choice-panel-surface rounded-2xl border border-amber-800/20 bg-amber-50/70 p-3 text-center space-y-3">
                <div>
                  <b>選択中：{selectedPractice}問</b>
                  <div className="text-xs text-slate-500">
                    {practiceField
                      ? level
                        ? `${practiceField} / ${level}`
                        : `${practiceField}の小単元を選んでください`
                      : "主要4単元を選んでください"}
                  </div>
                </div>
                <div>
                  <b>出題順</b>
                  <div className="grid grid-cols-2 gap-2">
                    <Btn kind={order === "number" ? "main" : ""} onClick={() => setOrder("number")}>
                      問題番号順
                    </Btn>
                    <Btn kind={order === "random" ? "main" : ""} onClick={() => setOrder("random")}>
                      ランダム
                    </Btn>
                  </div>
                </div>
                <Btn onClick={begin} disabled={!selectedPractice} kind="main">
                  📘 スタート
                </Btn>
              </div>
            </div>
          </div>
        </div>
      )}
    </Box>
  );
}
function Radar({ items, grade }) {
  const size = 220,
    c = 110,
    r = 72,
    n = items.length || 1,
    pt = (v) =>
      items
        .map((x, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / n,
            d = r * v(x, i);
          return `${c + Math.cos(a) * d},${c + Math.sin(a) * d}`;
        })
        .join(" "),
    data = pt((x) => x.accuracy / 100),
    topic = (x) =>
      grade === "全学年"
        ? recordGrades.map((g) => `${g}: ${det(`${g}${x.field}`)}`).join(" / ")
        : det(`${grade}${x.field}`),
    best = [...items].filter((x) => x.total).sort((a, b) => b.accuracy - a.accuracy)[0],
    weak = [...items].filter((x) => x.total).sort((a, b) => a.accuracy - b.accuracy)[0];
  return (
    <Box>
      <div id="radar" className="scroll-mt-4">
        <b>分野別レーダー</b>
        <div className="text-sm text-slate-600">各学年のA・Bを同じ重みで計算します。全学年では6つのテストの平均です。</div>
        <p className="text-xs text-slate-500">未受験は計算上0％ですが、不正解ではありません。練習・今日の5問は履歴に残り、レーダーには入りません。</p>
      </div>
      <div className="mx-auto max-w-xs">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full" role="img" aria-label={`${grade}の分野別評価。学年とA・Bを均等集計。詳しい内訳は下に表示。`}>
          <polygon points={pt(() => 1)} fill="none" stroke="#cbd5e1" />
          <polygon points={pt(() => 0.75)} fill="none" stroke="#e2e8f0" />
          <polygon points={pt(() => 0.5)} fill="none" stroke="#e2e8f0" />
          <polygon points={pt(() => 0.25)} fill="none" stroke="#e2e8f0" />
          {items.map((x, i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / n,
              ex = c + Math.cos(a) * r,
              ey = c + Math.sin(a) * r,
              lx = c + Math.cos(a) * (r + 22),
              ly = c + Math.sin(a) * (r + 22);
            return (
              <g key={x.field}>
                <line x1={c} y1={c} x2={ex} y2={ey} stroke="#e2e8f0" />
                <text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-700 text-[12px] font-bold"
                >
                  {x.field}
                </text>
              </g>
            );
          })}
          <polygon points={data} fill="rgba(14,165,233,.22)" stroke="#0284c7" strokeWidth="3" />
          {items.map((x, i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / n,
              d = (r * x.accuracy) / 100;
            return (
              <circle
                key={x.field}
                cx={c + Math.cos(a) * d}
                cy={c + Math.sin(a) * d}
                r="4"
                fill="#0284c7"
              />
            );
          })}
        </svg>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {items.map((x) => (
          <div
            key={x.field}
            className={`rounded-xl border p-2 text-center text-xs font-bold ${x.checked ? cls(x.accuracy) : "bg-slate-50 text-slate-600 border-slate-200"}`}
          >
            <div>{x.field}</div>
            <div className="text-[10px] font-normal text-slate-500">{topic(x)}</div>
            <div>{x.total ? `${x.accuracy}%` : "未実施"}</div>
            <div className="text-xs">受験済み {x.checked}/{x.slots.length}枠</div>
          </div>
        ))}
      </div>
      <div className="assessment-breakdowns">
        {items.map(x => (
          <details key={x.field} className="assessment-breakdown">
            <summary>{x.field}のテスト内訳</summary>
            <p>{x.missing.length ? `未受験：${x.missing.join("、")}` : "すべての枠で受験済みです。"}</p>
            {x.improving.length > 0 && <p>100％未満：{x.improving.join("、")}</p>}
            {!x.missing.length && !x.improving.length && <p>すべての枠で満点です！</p>}
            <ul>{x.slots.map(slot => (
              <li key={slot.unit}><b>{slot.unit}</b>：{slot.record ? `${displayAssessmentPercent(slot.accuracy)}％（${slot.score}/${slot.total}点・${recordDate(slot.record)}）` : "未受験（不正解とは別）"}</li>
            ))}</ul>
          </details>
        ))}
      </div>
      {best && weak && best.field !== weak.field ? (
        <div className="text-sm">
          <b>得意：</b>
          {best.field}（{best.accuracy}%） / <b>弱点：</b>
          {weak.field}（{weak.accuracy}%）
        </div>
      ) : (
        <p className="text-sm text-slate-500">{best ? `現在評価できる分野：${best.field}。未受験の分野は弱点とは別に表示します。` : "評価できるテストがたまると分析が表示されます。"}</p>
      )}
    </Box>
  );
}
function UnitLearningHistory({ unit, records }) {
  const all = chronologicalRecords(records).filter(r => (r.unitScores || []).some(x => x.unit === unit));
  const [kind, setKind] = useState(() => all.some(r => historyKind(r) === "test") ? "test" : all.some(r => historyKind(r) === "practice") ? "practice" : "unknown");
  const [limits, setLimits] = useState({});
  const rows = all.filter(r => historyKind(r) === kind);
  const limit = limits[kind] || 5;
  const assessment = unitAssessment(records, unit);
  const tests = all.filter(r => historyKind(r) === "test");
  const recent = tests[0]?.unitScores.find(x => x.unit === unit);
  const previous = tests[1]?.unitScores.find(x => x.unit === unit);
  return (
    <article className="learning-unit-summary">
      <h3>{unit}</h3>
      <p>レーダー：{assessment.record ? `${displayAssessmentPercent(assessment.accuracy)}％` : "未受験／評価できるテストなし"}</p>
      <p className="text-sm text-slate-600">{recent ? `${previous ? `前回${displayAssessmentPercent(previous.score / previous.total * 100)}％ → ` : ""}最新${displayAssessmentPercent(recent.score / recent.total * 100)}％` : "テスト履歴はまだありません。"}{all[0] ? ` ／ 最終学習 ${recordDate(all[0])}` : ""}</p>
      <details className="unit-history-details">
        <summary>履歴を見る（{all.length}件）</summary>
        <label className="history-kind-label">表示する履歴
          <select aria-label={`${unit}の履歴の種類`} value={kind} onChange={e => setKind(e.target.value)}>
            <option value="test">テスト</option><option value="practice">練習・今日の5問</option><option value="unknown">種別不明の過去記録</option>
          </select>
        </label>
        {!rows.length && <p>この種類の履歴はありません。</p>}
        <ol className="unit-history-list">{rows.slice(0, limit).map(r => {
          const slot = r.unitScores.find(x => x.unit === unit);
          const reason = assessmentReason(r, unit);
          const target = assessment.record && String(assessment.record.id) === String(r.id);
          return <li key={r.id}>
            <b>{recordDate(r)}　{slot.score}/{slot.total}点（{displayAssessmentPercent(slot.score / slot.total * 100)}％）</b>
            <span>{r.isRetry ? "間違えた問題の復習" : r.activityType === "daily" ? "今日の5問" : r.activityType || "種別不明"} ／ {r.quizMode || "モード不明"} ／ {tm(r.timeSeconds)}</span>
            <span className={target ? "assessment-target" : "text-slate-600"}>{target ? "レーダー評価対象：この枠の最新の完了テスト" : reason || "対象外：より新しい完了テストがあります"}</span>
          </li>;
        })}</ol>
        {rows.length > limit && <Btn onClick={() => setLimits(old => ({ ...old, [kind]: limit + 5 }))}>もっと見る（残り{rows.length - limit}件）</Btn>}
      </details>
    </article>
  );
}
function LearningHistory({ records, grade }) {
  const [otherLimit, setOtherLimit] = useState(5);
  const targetGrades = grade === "全学年" ? recordGrades : [grade];
  const recognized = unit => recordGrades.some(g => fieldNames.some(f => levels.some(l => unit === `${g}${f}${l}`)));
  const others = chronologicalRecords(records).filter(r => (!(r.unitScores || []).length || r.unitScores.some(x => !recognized(x.unit))) && (grade === "全学年" || r.grade === grade || (r.unitScores || []).some(x => String(x.unit).startsWith(grade))));
  return <section className="learning-history" aria-label="単元別の学習履歴">
    <h2 className="text-xl font-bold">単元別の学習記録</h2>
    <p className="text-sm text-slate-600">全件保存しています。各単元の「履歴を見る」で直近5件、「もっと見る」で過去分を表示します。</p>
    {targetGrades.map(g => <details key={g} className="history-grade" open={grade !== "全学年"}>
      <summary>{g}の学習記録（A・B別）</summary>
      <div className="learning-unit-grid">{uns(g).map(unit => <UnitLearningHistory key={unit} unit={unit} records={records} />)}</div>
    </details>)}
    <details className="history-grade">
      <summary>記述・その他／分類できない過去の履歴（{others.length}件）</summary>
      <ol className="unit-history-list">{others.slice(0, otherLimit).map(r => <li key={r.id}><b>{recordDate(r)}　{r.score}/{r.total}点</b><span>{r.unit || r.activityType || "分類不明"}／{r.quizMode || "モード不明"}</span><span>レーダー対象外：A・B別の完了テストとして確認できない記録です。</span></li>)}</ol>
      {others.length > otherLimit && <Btn onClick={() => setOtherLimit(otherLimit + 5)}>もっと見る</Btn>}
    </details>
  </section>;
}
function C({ children }) {
  return <div className="app-shell app-panel rounded-3xl p-5 sm:p-7 space-y-5">{children}</div>;
}
function Btn({ children, onClick, disabled, kind = "", className = "", ...props }) {
  const isStart = typeof children === "string" && children.includes("スタート");
  return (
    <button
      type="button"
      {...props}
      onClick={onClick}
      disabled={disabled}
      className={`app-btn rounded-xl px-4 py-3 font-bold border ${kind === "main" ? "button-primary" : "button-secondary"} ${disabled ? "opacity-40" : ""} ${isStart ? "start-cta" : ""} ${className}`}
    >
      {isStart && !children.includes("▶") ? "▶ " : ""}
      {children}
    </button>
  );
}

function ScienceText({ children }) {
  const parts = String(children ?? "").split(/(Ω|\d+(?:\.\d+)?N\b)/g);
  return parts.map((part, index) =>
    part === "Ω" ? (
      <span key={index} className="unit-ohm">Ω<span className="unit-reading">（オーム）</span></span>
    ) : /^\d+(?:\.\d+)?N$/.test(part) ? (
      <span key={index} className="unit-newton">{part}</span>
    ) : (
      <React.Fragment key={index}>{part}</React.Fragment>
    )
  );
}
function LinkBtn({ children, href, className = "" }) {
  return (
    <a
      href={href}
      className={`app-btn rounded-xl px-4 py-3 font-bold border border-amber-800/20 bg-white/90 text-center ${className}`}
    >
      {children}
    </a>
  );
}
function HomeLinks({ home }) {
  return (
    <nav className="home-links grid gap-2" aria-label="ホームリンク">
      <LinkBtn href={okuponHomeUrl}>オクポンホーム</LinkBtn>
      <Btn onClick={home}>理科ホーム</Btn>
      <LinkBtn href={mathHomeUrl}>数学ホーム</LinkBtn>
      <LinkBtn href={SCIENCE_IS_PREVIEW?"https://city-life-puzzle-20261227.oishi-okinawa-soba.chatgpt.site":"./school-okupon.html"} className="game-link">オクポンツクール</LinkBtn>
    </nav>
  );
}

function ReadyInfo({
  qs,
  quizType,
  solveMode,
  grade,
  field,
  level,
  descLevels,
  target,
  bestPerfect,
  dailyMode,
}) {
  const label = dailyMode
    ? "弱点優先・5問・練習モード"
    : quizType === "記述対策"
      ? `${grade || "中1"}・${field || "未選択"}・${descLevels.length}小単元`
      : quizType === "練習問題"
        ? `${grade || "中1"}・${field || "未選択"}・${level || "未選択"}`
        : `${grade}・${field}・${level}`;
  return (
    <Box className="ui-guide">
      <div>
        <div className="text-sm text-slate-500">準備完了</div>
        <div className="text-2xl font-black text-amber-900">
          {dailyMode
            ? "今日の5問"
            : quizType === "記述対策"
              ? "理科 考察問題"
              : quizType === "練習問題"
                ? "理科 練習"
                : "理科 一問一答"}
        </div>
        <div className="text-xs text-slate-500">{label}</div>
      </div>
      <div className="ready-grid">
        <div className="ready-stat">
          <span className="text-xs text-slate-500">問題数</span>
          <b>{qs.length}問</b>
        </div>
        <div className="ready-stat">
          <span className="text-xs text-slate-500">モード</span>
          <b>{solveMode}</b>
        </div>
        <div className="ready-stat">
          <span className="text-xs text-slate-500">目標時間</span>
          <b>{tm(target)}</b>
        </div>
        <div className="ready-stat">
          <span className="text-xs text-slate-500">全問正解ベスト</span>
          <b>{dailyMode ? "対象外" : bestPerfect ? tm(bestPerfect) : "まだなし"}</b>
        </div>
      </div>
    </Box>
  );
}

function HomeMiniRadar({ items }) {
  const size = 168,
    c = 84,
    r = 54,
    n = items.length || 1,
    point = (v) =>
      items
        .map((x, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / n,
            d = r * v(x, i);
          return `${c + Math.cos(a) * d},${c + Math.sin(a) * d}`;
        })
        .join(" "),
    data = point((x) => (x.total ? x.accuracy / 100 : 0));
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto mt-2 w-full max-w-[190px]">
      <polygon
        points={point(() => 1)}
        fill="rgba(255,255,255,.04)"
        stroke="rgba(255,255,255,.45)"
      />
      <polygon points={point(() => 0.75)} fill="none" stroke="rgba(255,255,255,.22)" />
      <polygon points={point(() => 0.5)} fill="none" stroke="rgba(255,255,255,.22)" />
      <polygon points={point(() => 0.25)} fill="none" stroke="rgba(255,255,255,.18)" />
      {items.map((x, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n,
          ex = c + Math.cos(a) * r,
          ey = c + Math.sin(a) * r,
          lx = c + Math.cos(a) * (r + 18),
          ly = c + Math.sin(a) * (r + 18);
        return (
          <g key={x.field}>
            <line x1={c} y1={c} x2={ex} y2={ey} stroke="rgba(255,255,255,.24)" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-amber-50 text-[10px] font-black"
            >
              {x.field}
            </text>
          </g>
        );
      })}
      <polygon points={data} fill="rgba(56,189,248,.32)" stroke="#7dd3fc" strokeWidth="3" />
      {items.map((x, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n,
          d = r * (x.total ? x.accuracy / 100 : 0);
        return (
          <circle
            key={x.field}
            cx={c + Math.cos(a) * d}
            cy={c + Math.sin(a) * d}
            r="3.5"
            fill="#facc15"
          />
        );
      })}
      <text x={c} y={c + 4} textAnchor="middle" className="fill-amber-50/70 text-[10px] font-black">
        100%
      </text>
    </svg>
  );
}

function HomeMotivation({
  records,
  streak,
  userGrade,
  startDaily,
  setQuizType,
  setSolveMode,
  setGrade,
  setField,
  setLevel,
  setDescLevels,
  onSelectQuestions,
}) {
  const stats = assessmentStats(records, "全学年"),
    active = stats.filter((x) => x.total),
    weak = active.length ? [...active].sort((a, b) => a.accuracy - b.accuracy)[0] : null,
    best = active.length ? [...active].sort((a, b) => b.accuracy - a.accuracy)[0] : null,
    total = records.reduce((s, r) => s + (Number(r.total) || 0), 0),
    perfects = records.filter((r) => r.total && r.score === r.total).length,
    levelNo = 1 + Math.floor(total / 50),
    xp = total % 50,
    badges = [
      ...new Set(
        records.flatMap((r) =>
          (r.unitScores || []).filter((x) => x.total && x.score === x.total).map((x) => x.unit),
        ),
      ),
    ].slice(0, 8),
    questGrade = recordGrades.includes(userGrade) ? userGrade : "中1",
    questField = weak?.field || "生物",
    mission = weak ? `${questField}の問題を確認しよう` : "まずは好きな単元から進めよう";
  const startQuest = () => {
    setQuizType("一問一答");
    setSolveMode("練習モード");
    setGrade(questGrade);
    setField(questField);
    setLevel("A");
    setDescLevels([]);
    onSelectQuestions?.();
    setTimeout(
      () =>
        document
          .getElementById("questions")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      0,
    );
  };
  return (
    <Box className="motivation-card">
      <div className="mission-grid">
        <div className="space-y-3">
          <div>
            <div className="text-xs font-black muted">TODAY'S MISSION</div>
            <div className="text-2xl font-black">{mission}</div>
            <div className="text-sm muted">小さく始めると、ちゃんと続きます。</div>
          </div>
          <div className="quest-panel">
            <div className="text-xs font-black muted">今日の5問</div>
            <div className="text-lg font-black">弱点から5分だけ復習</div>
            <div className="text-xs muted">
              間違えやすい単元を優先して、足りない分はランダムで出します。
            </div>
            <button
              onClick={startDaily}
              className="mt-3 w-full rounded-xl border border-sky-200 bg-sky-200 px-4 py-3 font-black text-slate-950"
            >
              今日の5問を始める
            </button>
          </div>
          <div className="quest-panel">
            <div className="text-xs font-black muted">弱点クエスト</div>
            <div className="text-lg font-black">
              {questGrade}・{questField}・A問題
            </div>
            <div className="text-xs muted">
              {weak
                ? `最近の正答率 ${weak.accuracy}%。ここを上げるとレーダーが伸びます。`
                : "履歴がたまるとおすすめが自動で出ます。"}
            </div>
            <button
              onClick={startQuest}
              className="mt-3 w-full rounded-xl border border-amber-300/70 bg-amber-300 px-4 py-3 font-black text-slate-950"
            >
              おすすめを選択する
            </button>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs font-black muted">
              <span>Lv.{levelNo} 学習EXP</span>
              <span>{xp}/50問</span>
            </div>
            <div className="xp-track">
              <div className="xp-fill" style={{ width: `${Math.max(6, (xp / 50) * 100)}%` }}></div>
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="quest-panel text-center">
            <div className="text-xs font-black muted">レーダー</div>
            <HomeMiniRadar items={stats} />
            {best && (
              <div className="mt-2 text-xs muted">
                得意 {best.field} / 弱点 {weak.field}
              </div>
            )}
          </div>
          <div>
            <div className="mb-2 text-xs font-black muted">満点バッジ</div>
            {badges.length ? (
              <div className="badge-row">
                {badges.map((u) => (
                  <div key={u} className="perfect-badge">
                    <div className="text-xl">◇</div>
                    <div>{u.replace(/^中[123]/, "")}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-white/10 p-3 text-sm muted">
                満点を取るとここにバッジが並びます。
              </div>
            )}
          </div>
          <div className="rounded-xl bg-white/10 p-3 text-xs muted">
            満点 {perfects}回 / 連続 {streak.current}日
          </div>
        </div>
      </div>
    </Box>
  );
}

const ScienceNavigation = React.createContext(null);

const SCIENCE_NAV_KEY = "scienceNavigationV1";
const SCIENCE_LESSON_TOPICS = {
  "water-balance-explanation":"water-balance","refraction-explanation":"refraction",
  "blood-circulation-explanation":"blood-circulation","moon-phase-explanation":"moon-phase",
  "solubility-explanation":"solubility-crystallization","dissolving-explanation":"dissolving",
  "states-explanation":"states-temperature","density-explanation":"density",
  "organic-explanation":"organic-inorganic","gases-explanation":"gases","metal-explanation":"metal-nonmetal",
};
const SCIENCE_ATTEMPT_SCREENS = new Set(["ready","quiz","result"]);
const SCIENCE_QUESTION_ROUTE = Object.freeze({"questions":"一問一答","consideration-questions":"記述対策","practice-questions":"練習問題"});
const SCIENCE_SCREEN_SET = new Set([
  "home","study-menu","ranking-coming-soon","upcoming-features","review-plans","weak-practice","questions","consideration-questions","practice-questions","profile","soon","records","explanations","explanation-updates","buddy-room","written-training","buzz-training",
  ...Object.keys(SCIENCE_LESSON_TOPICS),
]);
const validScienceScreen = screen => SCIENCE_SCREEN_SET.has(screen) || SCIENCE_ATTEMPT_SCREENS.has(screen);

function readScienceNav(state) {
  const entry = state?.[SCIENCE_NAV_KEY];
  if (!entry || !validScienceScreen(entry.screen) || !Number.isInteger(entry.depth) || entry.depth < 0 ||
      !Array.isArray(entry.trail) || !entry.trail.every(validScienceScreen)) return null;
  return entry;
}

function scienceLocation(screen) {
  LESSON_RESTORE_PENDING=false;
  const url=new URL(location.href);
  if(SCIENCE_LESSON_TOPICS[screen])url.searchParams.set("explanation",SCIENCE_LESSON_TOPICS[screen]);
  else url.searchParams.delete("explanation");
  if(/^(#density-|#organic-|#gases-|#states-|#dissolving-|#solubility-|#metal-)/.test(url.hash))url.hash="";
  return url.pathname+url.search+url.hash;
}

function App() {
  const [initial] = useState(() => {
    const saved = readScienceNav(history.state);
    const topic = new URLSearchParams(location.search).get("explanation");
    const deep = Object.keys(SCIENCE_LESSON_TOPICS).find(screen => SCIENCE_LESSON_TOPICS[screen] === topic);
    const restored = INITIAL_QUIZ_SESSION?.screen;
    const screen = deep || restored || (saved && !SCIENCE_ATTEMPT_SCREENS.has(saved.screen) ? saved.screen : saved?.trail.at(-1)) || "home";
    // On reload, only a real restored quiz session can open an attempt screen.
    const safeScreen = SCIENCE_ATTEMPT_SCREENS.has(screen) && !deep && !restored ? "home" : screen;
    const flow = saved?.flow || "";
    return {
      screen:safeScreen, depth:saved?.depth ?? 0,
      trail:saved?.screen===safeScreen ? saved.trail : (restored ? ["home","questions"] : []),
      flow,
    };
  });
  const [scr, updateScreen] = useState(initial.screen);
  const navigation = React.useRef({entry:initial, activeFlow:initial.flow, recovering:false, pendingBack:false});
  const readPrevious = entry => entry.trail.at(-1) || "home";
  const draw = entry => {
    navigation.current.entry=entry;
    updateScreen(entry.screen);
  };
  const allowLeave = () => navigation.current.entry.screen !== "quiz" || window.confirm(
    "学習を中断しますか？今回の途中の回答は保存されません。過去の学習記録は残ります。",
  );
  const setScr = (next) => {
    const nav=navigation.current;
    const old=nav.entry;
    if (next===old.screen) return;
    // A quiz attempt is one browser entry: never return to a running or completed test.
    const replace=SCIENCE_ATTEMPT_SCREENS.has(old.screen) &&
      (SCIENCE_ATTEMPT_SCREENS.has(next) || next==="home");
    const flow=next==="ready" ? (Date.now().toString(36)+":"+Math.random().toString(36).slice(2)) : nav.activeFlow;
    if(next==="ready")nav.activeFlow=flow;
    const entry={
      screen:next, depth:old.depth+(replace?0:1),
      trail:next==="home" ? [] : replace ? old.trail : [...old.trail,old.screen],
      flow:SCIENCE_ATTEMPT_SCREENS.has(next)?flow:"",
    };
    history[replace ? "replaceState" : "pushState"](
      {...history.state,[SCIENCE_NAV_KEY]:entry,lessonReader:null},"",scienceLocation(next)
    );
    draw(entry);
  };
  React.useLayoutEffect(() => {
    history.replaceState({...history.state,[SCIENCE_NAV_KEY]:initial},"");
    const onPop = event => {
      const nav=navigation.current, next=readScienceNav(event.state);
      nav.pendingBack=false;
      if(!next)return;
      if(nav.recovering){nav.recovering=false;return;}
      if(nav.entry.screen==="quiz" && next.screen!=="quiz" && !allowLeave()) {
        nav.recovering=true;
        history.forward();
        return;
      }
      if(next.screen==="quiz" || (SCIENCE_ATTEMPT_SCREENS.has(next.screen) && next.flow!==nav.activeFlow)){
        // Forward after abandoning a quiz or returning to a superseded attempt
        // must not revive old answers or a stale clock.
        const previous=[...next.trail].reverse().find(screen=>!SCIENCE_ATTEMPT_SCREENS.has(screen)) || "home";
        const safe={...next,screen:previous,flow:"",trail:previous==="home"?[]:next.trail.slice(0,next.trail.lastIndexOf(previous))};
        history.replaceState({...history.state,[SCIENCE_NAV_KEY]:safe,lessonReader:null},"",scienceLocation(previous));
        draw(safe);
        return;
      }
      // Reader summary/comic entries keep this same screen and restore independently.
      if(next.screen!==nav.entry.screen)LESSON_RESTORE_PENDING=false;
      draw(next);
    };
    window.addEventListener("popstate",onPop);
    return () => window.removeEventListener("popstate",onPop);
  }, []);
  const goBack = () => {
    const {entry}=navigation.current;
    const nav=navigation.current;
    if(nav.pendingBack||nav.recovering)return;
    if(entry.depth>0){nav.pendingBack=true;history.back();return;}
    if(!allowLeave())return;
    const previous=readPrevious(entry);
    if(previous===entry.screen)return;
    const fallback={...entry,screen:previous,trail:entry.trail.slice(0,-1),flow:""};
    history.replaceState({...history.state,[SCIENCE_NAV_KEY]:fallback,lessonReader:null},"",scienceLocation(previous));
    draw(fallback);
  };
  const goHome = () => { if (allowLeave()) setScr("home"); };
  return (
    <ScienceNavigation.Provider value={{ scr, setScr, goBack, goHome, previousScreen:navigation.current.entry.trail.at(-1) }}>
      <ScienceApp />
    </ScienceNavigation.Provider>
  );
}

// Grade-targeted notices are authorized by the server, not the local grade value.
function RikaGradeAnnouncementBox({cloudUser,profileSaved,allowPopup=true,onStudy,onWritten}){
  const host=React.useRef(null), callbacks=React.useRef({onStudy,onWritten});
  callbacks.current={onStudy,onWritten};
  const userId=profileSaved?cloudUser?.id:null;
  React.useEffect(()=>{
    if(!host.current||!window.RikaGradeAnnouncement)return;
    return window.RikaGradeAnnouncement.student(host.current,{db:sb,userId,preview:SCIENCE_IS_PREVIEW,allowPopup,onStudy:()=>callbacks.current.onStudy?.(),onWritten:()=>callbacks.current.onWritten?.()});
  },[userId,allowPopup]);
  return <div ref={host} aria-label="先生からのお知らせ">先生からのお知らせ</div>;
}
function ScienceApp() {
  const { scr, setScr } = React.useContext(ScienceNavigation);
  const restored = INITIAL_QUIZ_SESSION;
  const savedName = () => localStorage.getItem(N) || "",
    savedGrade = () => localStorage.getItem(G) || "",
    savedProfile = () => localStorage.getItem(P) === "1" && !!savedName() && !!savedGrade();
  const [name, setName] = useState(savedName),
    [userGrade, setUserGrade] = useState(savedGrade),
    [profileSaved, setProfileSaved] = useState(savedProfile),
    [quizType, setQuizType] = useState(restored?.quizType || "一問一答"),
    [solveMode, setSolveMode] = useState(restored?.solveMode || "練習モード"),
    [descLevels, setDescLevels] = useState(restored?.descLevels || []),
    [grade, setGrade] = useState(() => restored?.grade || savedGrade() || "中1"),
    [field, setField] = useState(restored?.field || ""),
    [level, setLevel] = useState(restored?.level || ""),
    [qs, setQs] = useState(restored?.qs || []),
    [i, setI] = useState(restored?.i || 0),
    [ans, setAns] = useState(restored?.ans || {}),
    [selected, setSelected] = useState(restored?.selected || ""),
    firstAnswers = React.useRef(restored?.firstAnswers || {}),
    [hist, setHist] = useState(restored?.hist || []),
    [wrongs, setWrongs] = useState(restored?.wrongs || []),
    [records, setRecords] = useState([]),
    [bestTimes, setBestTimes] = useState({}),
    [rg, setRg] = useState("全学年"),
    [order, setOrder] = useState(restored?.order || "number"),
    [back, setBack] = useState(false),
    [sec, setSec] = useState(Math.floor((restored?.elapsedMs || 0) / 1000)),
    [finalSec, setFinalSec] = useState(restored?.finalSec || 0),
    [start, setStart] = useState(restored?.screen === "quiz" ? Date.now() : null),
    [streak, setStreak] = useState({ lastDate: "", current: 0, best: 0 }),
    [result, setResult] = useState(restored?.result || null),
    [reviewMode, setReviewMode] = useState(restored?.reviewMode || false),
    [buddyFocus, setBuddyFocus] = useState(restored?.buddyFocus || ""),
    [dailyMode, setDailyMode] = useState(restored?.dailyMode || false),
    [cloudUser, setCloudUser] = useState(null),
    [cloud, setCloud] = useState({
      label: "クラウド保存を準備中",
      detail: "この端末の履歴もそのまま保存されます。",
    });
  // Minimal teacher-only latest activity; failed writes never block learning.
  // No local history upload: these timestamps describe only live authenticated actions.
  const activityIdentity=React.useRef(null);
  const trackLatest=React.useCallback((kind)=>{
    const binding=activityIdentity.current;
    if(!binding||!sb||SCIENCE_IS_PREVIEW||!["app","question","game"].includes(kind))return;
    if(localStorage.getItem(P)!=="1"||localStorage.getItem(N)!==binding.name||localStorage.getItem(G)!==binding.grade)return;
    void sb.auth.getSession().then(({data,error})=>{
      if(error||activityIdentity.current!==binding||data?.session?.user?.id!==binding.id)return;
      if(localStorage.getItem(P)!=="1"||localStorage.getItem(N)!==binding.name||localStorage.getItem(G)!==binding.grade)return;
      return sb.rpc("record_student_latest_activity",{p_kind:kind,p_expected_user:binding.id});
    }).catch(()=>{});
  },[]);
  React.useEffect(()=>{
    if(!cloudUser?.id||!profileSaved||!name||!userGrade||SCIENCE_IS_PREVIEW||!sb)return;
    const binding={id:cloudUser.id,name,grade:userGrade,appStarted:false};activityIdentity.current=binding;
    let hiddenAt=null;
    // This is authenticated app access, not a token refresh or periodic profile upsert.
    if(document.visibilityState!=="visible")hiddenAt=Date.now()-60000;
    const onVisibility=()=>{
      if(document.visibilityState==="hidden"){hiddenAt=Date.now();return;}
      if(binding.appStarted&&hiddenAt!==null&&Date.now()-hiddenAt>=60000)trackLatest("app");
      hiddenAt=null;
    };
    document.addEventListener("visibilitychange",onVisibility);
    return()=>{if(activityIdentity.current===binding)activityIdentity.current=null;document.removeEventListener("visibilitychange",onVisibility)};
  },[cloudUser?.id,profileSaved,name,userGrade,trackLatest]);
  const questionRouteType=SCIENCE_QUESTION_ROUTE[scr]||null;
  React.useLayoutEffect(()=>{
    if(questionRouteType&&quizType!==questionRouteType){setQuizType(questionRouteType);setField("");setLevel("");setDescLevels([]);}
  },[questionRouteType,quizType]);
  const reviewAlerts=useRikaReviewAlerts({name,grade:userGrade,profileSaved,screen:scr});
  const reviewAlertReplay=React.useRef(restored?.reviewAlertReplay||null);
  const [storageWarning, setStorageWarning] = useState("");
  const [quotaRevision, setQuotaRevision] = useState(0);
  const [startingTest, setStartingTest] = useState(false);
  const [attemptMessage, setAttemptMessage] = useState("");
  const startingTestRef = React.useRef(false);
  const testAttemptId = React.useRef(typeof restored?.testAttemptId === "string" && restored.testAttemptId ? restored.testAttemptId : randomId());
  useEffect(() => {
    let timer;
    const refresh=()=>setQuotaRevision(v=>v+1);
    const storage=event=>{if([TEST_ATTEMPT_KEY,S,SCODE,N].includes(event.key)||event.key===null)refresh();};
    const schedule=()=>{
      const next=Date.parse(testAttemptDay()+"T00:00:00+09:00")+86400000;
      timer=setTimeout(()=>{refresh();schedule();},Math.max(30,next-Date.now()+30));
    };
    schedule();
    window.addEventListener("storage",storage);window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);
    return ()=>{clearTimeout(timer);window.removeEventListener("storage",storage);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh);};
  }, []);
  const elapsedMs = React.useRef(restored?.elapsedMs || 0);
  const tickAnchor = React.useRef(null);
  const sessionId = React.useRef(restored?.sessionId || Date.now());
  const correctRemaining = React.useRef(restored?.correctRemainingMs ?? 1000);
  const correctDeadline = React.useRef(null);
  const checkpoint = React.useRef(null);
  const clockRead = () => elapsedMs.current + (tickAnchor.current === null ? 0 : Math.max(0, performance.now() - tickAnchor.current));
  const flushClock = () => { elapsedMs.current = clockRead(); tickAnchor.current = null; return elapsedMs.current; };
  const resetAttempt = () => {
    flushClock(); elapsedMs.current = 0; correctRemaining.current = 1000; correctDeadline.current = null;
    sessionId.current = Date.now(); testAttemptId.current = randomId();reviewAlertReplay.current=null; setAttemptMessage(""); setSelected("");
  };
  useEffect(() => {
    if (!["density-explanation","organic-explanation","gases-explanation","states-explanation","dissolving-explanation","solubility-explanation"].includes(scr)) window.scrollTo({ top: 0, behavior: "instant" });
  }, [scr]);
  React.useLayoutEffect(() => {
    if (scr === "quiz" && window.scrollY > 0) window.scrollTo({top:0,behavior:"instant"});
  }, [scr, i]);
  const syncProfile = async (user, displayName, schoolGrade) => {
    if (!sb || !user || !displayName || !schoolGrade) return;
    const { error } = await sb
      .from("student_profiles")
      .upsert({
        id: user.id,
        student_code: studentCode(),
        display_name: displayName.slice(0, 24),
        school_grade: schoolGrade,
      });
    if (error) throw error;
  };
  const syncRecords = async (user, list) => {
    if (!sb || !user || !list.length) return;
    // Restored records are intentionally local-only. Existing cloud records must never be overwritten by an imported backup.
    const imported=RikaSecureBackup.locallyRestoredIds(localStorage,scienceStorageKey);
    list=list.filter(r=>!imported.has(String(r.id)));
    if(!list.length)return;
    const { error } = await sb.from("learning_records").upsert(
      list.map((r) => cloudRecord(r, user.id)),
      { onConflict: "client_record_id" },
    );
    if (error) throw error;
  };
  useEffect(() => {
    setRecords(asArray(load(S)));
    setBestTimes(load(BT, {}));
    setStreak(asStreak(load(T, { lastDate: "", current: 0, best: 0 })));
    setName(localStorage.getItem(N) || "");
    setUserGrade(localStorage.getItem(G) || "");
  }, []);
  // Achievement-only sync from the existing local full-test records. No additional external service.
  useEffect(()=>{if(profileSaved&&name.trim()&&records.length)buddyDispatch({type:"grade-mastery",records,name:name.trim()});},[records,name,profileSaved]);
  useEffect(() => {
    let active = true;
    const connect = async () => {
      try {
        if (!sb) {
          if (active)
            setCloud({
              label: SCIENCE_IS_PREVIEW ? "テスト専用・この端末に保存中" : "この端末に保存中",
              detail: SCIENCE_IS_PREVIEW ? "本番の学習記録・先生用ページには送信されません。" : "クラウド保存の読み込みに失敗しました。",
            });
          return;
        }
        let {
          data: { session },
          error,
        } = await sb.auth.getSession();
        if (error) throw error;
        if (!session) {
          const signed = await sb.auth.signInAnonymously();
          if (signed.error) throw signed.error;
          session = signed.data.session;
        }
        const user = session?.user;
        if (!user) throw new Error("匿名ログインを開始できませんでした。");
        const localName = localStorage.getItem(N) || "",
          localGrade = localStorage.getItem(G) || "",
          localRecords = asArray(load(S));
        if (localName && localGrade) {
          await syncProfile(user, localName, localGrade);
          await syncRecords(user, localRecords);
        }
        if (active) {
          setCloudUser(user);
          setCloud({
            label: "クラウドに保存済み",
            detail: "学習記録を先生用ページと同期しました。",
          });
        }
      } catch (error) {
        console.warn("Cloud sync is unavailable.", error);
        if (active)
          setCloud({
            label: "この端末に保存中",
            detail: "通信できない時も履歴はこの端末に残ります。",
          });
      }
    };
    void connect();
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!cloudUser || !profileSaved || !name || !userGrade) return;
    const sync = async () => {
      try {
        await syncProfile(cloudUser, name, userGrade);
        // Registration first: the server accepts events only for a registered account.
        const binding=activityIdentity.current;
        if(binding?.id===cloudUser.id&&binding.name===name&&binding.grade===userGrade&&!binding.appStarted&&document.visibilityState==="visible"){
          binding.appStarted=true;trackLatest("app");
        }
        await syncRecords(cloudUser, records);
        setCloud({ label: "クラウドに保存済み", detail: "学習記録を先生用ページと同期しました。" });
      } catch (error) {
        console.warn("Cloud sync retry failed.", error);
        setCloud({
          label: "この端末に保存中",
          detail: "通信できない時も履歴はこの端末に残ります。",
        });
      }
    };
    const retry = () => {
      if (document.visibilityState === "visible") void sync();
    };
    void sync();
    const timer = setInterval(retry, 30000);
    window.addEventListener("online", retry);
    document.addEventListener("visibilitychange", retry);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", retry);
      document.removeEventListener("visibilitychange", retry);
    };
  }, [cloudUser, profileSaved, name, userGrade, records]);
  const filtered = useMemo(
      () =>
        quizType === "記述対策"
          ? data.filter(
              (q) =>
                q.grade === (grade || "中1") && q.field === field && descLevels.includes(q.level),
            )
          : quizType === "練習問題"
            ? practiceData.filter(
                (q) => q.grade === (grade || "中1") && q.field === field && q.level === level,
              )
            : data.filter(
                (q) =>
                  (grade === "全学年" || q.grade === grade) &&
                  (field === "全分野" || q.field === field) &&
                  q.level === level,
              ),
      [quizType, descLevels, grade, field, level],
    ),
    cur = qs[i],
    ck = cur ? k(cur) : "",
    picked = ans[ck] || "",
    correctFeedback = scr === "quiz" && solveMode === "練習モード" && picked && picked === cur?.answer,
    answered = qs.filter((q) => ans[k(q)]).length,
    target = qs.length * 10,
    unit =
      grade && field && level && grade !== "全学年" && field !== "全分野"
        ? `${grade}${field}${level}`
        : "",
    unitRecs = unit ? rec(records, unit) : [],
    bestKey = grade && field && level ? `${grade}-${field}-${level}` : "",
    bestPerfect = bestKey ? Number(bestTimes[bestKey]) || 0 : 0,
    fw = useMemo(
      () =>
        Array.from({ length: 20 }, (_, id) => ({
          id,
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 50}%`,
          delay: `${id * 0.08}s`,
        })),
      [scr],
    );

  const testQuota = useMemo(() => testAttemptStatus(testAttemptUnit(quizType,grade,field,level),new Date(),null,scr==="ready"?testAttemptId.current:""), [quizType,grade,field,level,quotaRevision,records,name,scr]);

  useEffect(() => {
    if (scr !== "quiz" || !start || correctFeedback) return;
    tickAnchor.current = performance.now();
    const timer = setInterval(() => setSec(Math.floor(clockRead() / 1000)), 100);
    return () => { clearInterval(timer); flushClock(); };
  }, [scr, start, correctFeedback]);

  // Saving an elapsed duration, never a wall-clock start time, excludes reload downtime.
  checkpoint.current = () => {
    try {
      if (!["ready", "quiz", "result"].includes(scr) || !qs.length) {
        localStorage.removeItem(QUIZ_SESSION_KEY);
        return;
      }
      const remaining = correctDeadline.current === null ? correctRemaining.current : Math.max(0, correctDeadline.current - performance.now());
      save(QUIZ_SESSION_KEY, { version: 1, owner: savedName(), screen: scr, sessionId: sessionId.current,
        quizType, solveMode, descLevels, grade, field, level, qs, i, ans, selected, testAttemptId:testAttemptId.current, firstAnswers: firstAnswers.current,
        hist, wrongs, order, elapsedMs: clockRead(), finalSec, reviewMode, buddyFocus, dailyMode, result,
        correctRemainingMs: remaining,reviewAlertReplay:reviewAlertReplay.current });
    } catch {
      setStorageWarning("途中経過を保存できません。リロードすると再開できない可能性があります。履歴は変更していません。");
    }
  };
  useEffect(() => { checkpoint.current?.(); }, [scr, qs, i, ans, selected, quizType, solveMode, result]);
  useEffect(() => {
    const persist = () => checkpoint.current?.();
    const timer = setInterval(persist, 250);
    window.addEventListener("pagehide", persist);
    document.addEventListener("visibilitychange", persist);
    return () => { clearInterval(timer); window.removeEventListener("pagehide", persist); document.removeEventListener("visibilitychange", persist); };
  }, []);

  const streakNext = () => {
    const today = dk();
    if (streak.lastDate === today) return streak;
    const c = streak.lastDate === add(today, -1) ? streak.current + 1 : 1;
    return { lastDate: today, current: c, best: Math.max(streak.best, c) };
  };
  const savePerfectBest = (score, time) => {
    if (
      reviewMode || quizType !== "一問一答" ||
      solveMode !== "テストモード" ||
      !bestKey ||
      score !== qs.length ||
      !qs.length
    )
      return;
    const old = Number(bestTimes[bestKey]) || 0;
    if (old && old <= time) return;
    const next = { ...bestTimes, [bestKey]: time };
    save(BT, next);
    setBestTimes(next);
  };
  const saveRes = (h, score, time) => {
    const r = {
        id: sessionId.current,
        date: dk(),
        userName: name.trim() || "名前なし",
        score,
        total: qs.length,
        accuracy: Math.round((score / qs.length) * 100),
        timeSeconds: time,
        unitScores: us(h),
        ...(!dailyMode && !reviewMode && quizType==="一問一答" ? {topicScores:buddyTopicScores(h)} : {}),
        activityType: dailyMode ? "daily" : quizType,
        quizMode: solveMode,
        grade: dailyMode ? "" : grade,
        field: dailyMode ? "" : field,
        unit: dailyMode ? "今日の5問" : unit,
        isRetry: reviewMode,
        ...(buddyFocus ? {focusTopic:buddyFocus} : {}),
        completed: true,
        assessmentVersion: ASSESSMENT_POLICY,
        questionKeys: h.map(k),
      },
      rs = mergeRecords(r, records),
      st = streakNext();
    save(S, rs);
    setRecords(rs);
    if (r.activityType==="一問一答" && !r.isRetry && r.completed && r.total>0 && r.score===r.total) {
      buddyDispatch({type:"perfect",id:"quiz:"+r.id,eligible:true});
    }
    try {
      save(T, st);
      setStreak(st);
      savePerfectBest(score, time);
    } catch (error) {
      setStorageWarning(
        "結果は保存しましたが、連続学習やベストタイムの更新に失敗しました。履歴をバックアップしてください。",
      );
    }
    if (cloudUser) {
      setCloud({ label: "先生用ページへ保存中", detail: "学習記録をクラウドに送信しています。" });
      void syncRecords(cloudUser, [r])
        .then(() =>
          setCloud({
            label: "先生用ページへ保存済み",
            detail: "先生用ページには30秒以内に反映されます。",
          }),
        )
        .catch((error) => {
          console.warn("Cloud record sync failed.", error);
          setCloud({
            label: "この端末に保存中",
            detail: "クラウドへの同期は次回の接続時に再試行します。",
          });
        });
    }
    const kind=reviewAlertReplay.current?.kind||(dailyMode?"daily":quizType==="記述対策"?"consideration":quizType==="練習問題"?"practice":"one");
    const snap=window.RikaReviewAlerts.snapshot({id:r.id,kind,h,score,now:Date.now()},data,practiceData);
    if(snap)void reviewAlerts.settle(snap);
    return snap;
  };
  const startQuiz = async () => {
    if (startingTestRef.current) return;
    startingTestRef.current=true;setStartingTest(true);setAttemptMessage("");
    try {
      const limitedUnit=solveMode==="テストモード"&&!reviewMode&&!dailyMode ? testAttemptUnit(quizType,grade,field,level) : "";
      if(limitedUnit) {
        const reserved=await reserveTestAttempt(limitedUnit,testAttemptId.current,sessionId.current);
        setQuotaRevision(v=>v+1);
        if(!reserved.ok){setAttemptMessage(reserved.message);return;}
      }
      elapsedMs.current=0;tickAnchor.current=null;
      setSelected("");setSec(0);setFinalSec(0);setStart(Date.now());setScr("quiz");
    } finally {startingTestRef.current=false;setStartingTest(false);}
  };

  const begin = () => {
    if (!filtered.length) {
      setScr("soon");
      return;
    }
    const ordered = order === "number" ? [...filtered].sort((a, b) => a.no - b.no) : sh(filtered);
    resetAttempt();
    setQs(ordered.map(mq));
    setI(0);
    setAns({});
    firstAnswers.current = {};
    setHist([]);
    setWrongs([]);
    setResult(null);
    setBack(false);
    setSec(0);
    setFinalSec(0);
    setStart(null);
    setBuddyFocus("");setReviewMode(false);
    setDailyMode(false);
    setScr("ready");
  };
  const openReviewAlert=plan=>{
    const exact=window.RikaReviewAlerts.resolve(plan,data,practiceData);
    if(!exact?.length)return false;
    const kind=plan.kind,gradesIn=[...new Set(exact.map(q=>q.grade))],fieldsIn=[...new Set(exact.map(q=>q.field))],levelsIn=[...new Set(exact.map(q=>q.level))];
    resetAttempt();reviewAlertReplay.current={kind,keys:[...plan.keys],key:plan.key};
    setQuizType(kind==="consideration"?"記述対策":kind==="practice"?"練習問題":"一問一答");
    setSolveMode("練習モード");setGrade(gradesIn.length===1?gradesIn[0]:"全学年");setField(fieldsIn.length===1?fieldsIn[0]:"全分野");setLevel(levelsIn.length===1?levelsIn[0]:"");setDescLevels(kind==="consideration"?levelsIn:[]);
    setQs(exact.map(mq));setI(0);setAns({});firstAnswers.current={};setHist([]);setWrongs([]);setResult(null);setBack(false);setSec(0);setFinalSec(0);setStart(null);setBuddyFocus("");setReviewMode(true);setDailyMode(false);setScr("ready");return true;
  };
  const openBuddyReview=entry=>{
    const match=BUDDY_UNIT.exec(entry?.unit||"");
    if(!match)return;
    const plan=buddyReviewPlan(entry,data);
    setQuizType("一問一答");setSolveMode("練習モード");setGrade(match[1]);setField(match[2]);setLevel(match[3]);setDescLevels([]);setDailyMode(false);
    if(plan.kind==="topic"){
      resetAttempt();setQs([...plan.questions].sort((a,b)=>a.no-b.no).map(mq));setI(0);setAns({});firstAnswers.current={};setHist([]);setWrongs([]);setResult(null);setBack(false);setSec(0);setFinalSec(0);setStart(null);
      setBuddyFocus(plan.topic);setReviewMode(true);setScr("ready");
    }else{setBuddyFocus("");setReviewMode(false);setScr("questions");}
  };
  const startDaily = () => {
    const daily = dailyFive(records, userGrade);
    if (!daily.length) {
      setScr("soon");
      return;
    }
    resetAttempt();
    setQuizType("一問一答");
    setSolveMode("練習モード");
    setGrade(recordGrades.includes(userGrade) ? userGrade : "全学年");
    setField("今日の5問");
    setLevel("");
    setDescLevels([]);
    setQs(daily.map(mq));
    setI(0);
    setAns({});
    firstAnswers.current = {};
    setHist([]);
    setWrongs([]);
    setResult(null);
    setBack(false);
    setSec(0);
    setFinalSec(0);
    setStart(null);
    setBuddyFocus("");setReviewMode(false);
    setDailyMode(true);
    setScr("ready");
  };
  const finish = (a) => {
    const h = qs.map((q) => {
        const s = firstAnswers.current[k(q)] ?? a[k(q)];
        return { ...q, selected: s || "未回答", correct: s === q.answer };
      }),
      score = h.filter((x) => x.correct).length,
      time = Math.floor(flushClock() / 1000);
    setHist(h);
    setWrongs(h.filter((x) => !x.correct));
    setFinalSec(time);
    setStart(null);
    let saved = true,
      saveFailed = false,reviewSnapshot=null;
    {
      try {
        reviewSnapshot=saveRes(h, score, time);
      } catch (error) {
        saved = false;
        saveFailed = true;
        setStorageWarning(
          "この結果を端末に保存できませんでした。既存の履歴は変更していません。この画面を閉じずに再保存してください。",
        );
      }
    }
    setResult({ score, total: qs.length, praise: pr(score, qs.length), saved, saveFailed,reviewSnapshot });
    setScr("result");
  };
  const choose = (c) => {
      if (picked) return;
      if (selected !== c) { setSelected(c); return; }
      setSelected("");
      if (solveMode === "練習モード" && c === cur.answer) {
        setSec(Math.floor(flushClock() / 1000));
        correctRemaining.current = 1000;
      }
      if (!Object.prototype.hasOwnProperty.call(firstAnswers.current, ck)) {
        firstAnswers.current[ck] = c;
      }
      trackLatest("question");
      const n = { ...ans, [ck]: c };
      setAns(n);
      if (solveMode === "練習モード") return;
      i + 1 < qs.length ? (setI(i + 1), setBack(false)) : finish(n);
    },
    next = () => {
      setSelected(""); correctRemaining.current = 1000; correctDeadline.current = null;
      return i + 1 < qs.length ? (setI(i + 1), setBack(false)) : finish(ans);
    },
    prev = () => {
      setBack(true);
      setI(Math.max(0, i - 1));
    },
    home = () => setScr("home");
  useEffect(() => {
    if (!correctFeedback) return;
    const remaining = Math.min(1000, Math.max(0, correctRemaining.current));
    correctDeadline.current = performance.now() + remaining;
    const timer = setTimeout(() => next(), remaining);
    return () => { clearTimeout(timer); correctRemaining.current = Math.max(0, (correctDeadline.current ?? performance.now()) - performance.now()); correctDeadline.current = null; };
  }, [scr, solveMode, i, picked]);
  const retryResultSave = () => {
    try {
      const reviewSnapshot=saveRes(hist,result.score,finalSec);
      setResult({ ...result, saved: true, saveFailed: false,reviewSnapshot });
      setStorageWarning("");
    } catch (error) {
      setStorageWarning(
        "まだ保存できません。この画面を開いたまま、端末の空き容量や保存設定を確認してください。",
      );
    }
  };
  const register = () => {
      const n = name.trim();
      if (!n || !userGrade) return;
      localStorage.setItem(N, n);
      localStorage.setItem(G, userGrade);
      localStorage.setItem(P, "1");
      setName(n);
      setUserGrade(userGrade);
      setProfileSaved(true);
      setGrade(userGrade);
      if (cloudUser)
        void syncProfile(cloudUser, n, userGrade).catch((error) => {
          console.warn("Cloud profile sync failed.", error);
          setCloud({
            label: "この端末に保存中",
            detail: "プロフィールの同期は次回の接続時に再試行します。",
          });
        });
      setScr("home");
    },
    review = () => {
      const ordered = order === "number" ? [...wrongs].sort((a, b) => a.no - b.no) : sh(wrongs);
      resetAttempt();
      setQs(ordered.map(mq));
      setI(0);
      setAns({});
      firstAnswers.current = {};
      setHist([]);
      setWrongs([]);
      setResult(null);
      setBack(false);
      setSec(0);
      setFinalSec(0);
      setStart(null);
      setReviewMode(true);
      setDailyMode(dailyMode);
      setScr("ready");
    };

  if (scr === "profile" || (!profileSaved && !["water-balance-explanation","refraction-explanation","blood-circulation-explanation","moon-phase-explanation","explanations", "metal-explanation", "density-explanation", "organic-explanation", "gases-explanation", "states-explanation", "dissolving-explanation", "solubility-explanation", "explanation-updates"].includes(scr)))
    return (
      <Main buddyScreen="profile">
        <C>
          <div className="text-center space-y-2">
            <div className="text-5xl">🐱</div>
            <h1 className="text-3xl font-black">はじめに設定</h1>
            <p className="text-slate-500">名前と伝達事項を見る学年を登録してください。</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="student-name" className="font-bold">
              表示名
            </label>
            <input
              id="student-name"
              autoComplete="nickname"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength="24"
              placeholder="本名ではなくニックネームを入力"
              className="w-full rounded-2xl border px-4 py-3"
            />
          </div>
          <div>
            <b>伝達事項を見る学年</b>
            <B items={recordGrades} value={userGrade} set={setUserGrade} />
          </div>
          <Box>
            <b>学習記録の保存</b>
            <p className="text-sm font-bold text-sky-700">{cloud.label}</p>
            <p className="text-xs text-slate-500">{cloud.detail}</p>
            <p className="text-xs text-slate-500">学習状況と利用した最終日時は先生だけが確認できます。</p>
          </Box>
          <Btn onClick={register} disabled={!name.trim() || !userGrade} kind="main">
            設定を保存
          </Btn>
          {profileSaved && (
            <>
              <BackupCard cloudUser={cloudUser} />
              <Btn onClick={home}>保存せずにホームへ戻る</Btn>
            </>
          )}
        </C>
      </Main>
    );
  if (Object.hasOwn(ANIMATION_LESSONS,scr))
    return <Main><C><AnimationLesson key={scr} topic={scr} /></C></Main>;
  if (scr === "solubility-explanation")
    return <Main><C><LessonReader topic="solubility-crystallization"><SolubilityExplanation /></LessonReader></C></Main>;
  if (scr === "dissolving-explanation")
    return <Main><C><LessonReader topic="dissolving"><DissolvingExplanation /></LessonReader></C></Main>;
  if (scr === "states-explanation")
    return <Main><C><LessonReader topic="states-temperature"><StatesTemperatureExplanation /></LessonReader></C></Main>;
  if (scr === "gases-explanation")
    return <Main><C><LessonReader topic="gases"><GasesExplanation /></LessonReader></C></Main>;
  if (scr === "organic-explanation")
    return <Main><C><LessonReader topic="organic-inorganic"><OrganicExplanation /></LessonReader></C></Main>;
  if (scr === "density-explanation")
    return <Main><C><LessonReader topic="density"><DensityExplanation /></LessonReader></C></Main>;
  if (scr === "metal-explanation")
    return <Main><C><MetalExplanation /></C></Main>;
  if (scr === "explanations")
    return (
      <Main>
        <C>
          <header><p className="eyebrow">中学理科</p><h1 className="text-2xl font-black">解説を読む</h1><p>アニメーション・図・文章で、なぜそうなるかを確かめよう。</p></header>
          <nav aria-label="理科の分野" style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:6,margin:"12px 0 20px"}}>
            {[["physics","物理"],["chemistry","化学"],["biology","生物"],["earth","地学"]].map(([id,label])=><button key={id} type="button" onClick={()=>document.getElementById("explanation-"+id)?.scrollIntoView({block:"start"})} style={{border:"1px solid #bad2d6",borderRadius:8,background:"#edf7f7",color:"#165565",fontWeight:800,minHeight:44}}>{label}</button>)}
          </nav>
          {[["physics","物理",[[1,[{"title":"光の反射｜角度はどこから測る？","video":"./assets/video-library/reflection.mp4"},{"title":"鏡の反射作図｜AからBへ","video":"./assets/video-library/mirror.mp4"},{"screen":"refraction-explanation","title":"光の屈折：なぜ曲がる？","label":"GIF・図解"},{"title":"凸レンズ｜実像はどこにできる？","video":"./assets/video-library/convex-real.mp4"},{"title":"ばねののび","video":"./assets/video-library/spring.mp4"}]],[2,[{"title":"直列・並列｜片方を切ったら","video":"./assets/video-library/circuits.mp4"},{"title":"電磁誘導","video":"./assets/video-library/induction.mp4"}]],[3,[{"title":"定滑車と動滑車｜力と距離の関係","video":"./assets/video-library/pulleys.mp4"},{"title":"水圧｜ゴム膜のへこみ","video":"./assets/video-library/water-pressure.mp4"},{"title":"浮力｜ばねばかりで調べる","video":"./assets/video-library/buoyancy.mp4"}]]]],["chemistry","化学",[[1,[{"screen":"metal-explanation","title":"金属と非金属","label":"図解・解説"},{"screen":"density-explanation","title":"密度","label":"図解・漫画"},{"screen":"organic-explanation","title":"有機物と無機物","label":"図解・漫画"},{"title":"溶解度と再結晶","video":"./assets/animations/recrystallization-20261215.mp4","screen":"solubility-explanation","label":"図解・漫画"},{"screen":"dissolving-explanation","title":"溶けるしくみ","label":"図解・漫画"},{"screen":"states-explanation","title":"状態変化と温度","label":"図解・漫画"},{"screen":"gases-explanation","title":"気体の性質と集め方","label":"図解・漫画"}]],[2,[{"screen":"water-balance-explanation","title":"水の分解：なぜ係数が必要？","label":"静止画・GIF"}]],[3,[{"title":"酸・アルカリと中和","video":"./assets/video-library/neutralization.mp4"}]]]],["biology","生物",[[2,[{"title":"血液の循環：なぜ肺を通る？","video":"./assets/animations/pulmonary-route-20261215.mp4","screen":"blood-circulation-explanation","label":"GIF・図解"},{"title":"小腸の柔毛｜養分の２つの行き先","video":"./assets/video-library/villi.mp4"},{"title":"肝臓と腎臓｜尿素をつくる場所と出す場所","video":"./assets/video-library/urea.mp4"}]],[3,[{"title":"体細胞分裂｜タマネギの根はどう伸びる？","video":"./assets/cell-division/onion-root-mitosis.mp4","href":"./cell-division.html","label":"動画・確認問題"},{"title":"遺伝｜減数分裂から受精と種子まで","video":"./assets/video-library/genetics.mp4"}]]]],["earth","地学",[[2,[{"title":"雲ができるまで｜上昇と膨張","video":"./assets/video-library/clouds.mp4"},{"title":"寒冷前線と温暖前線｜雲・雨・気温・風向","video":"./assets/video-library/fronts.mp4"},{"title":"海陸風｜昼と夜で風向が変わる理由","video":"./assets/weather-winds/sea-land.mp4?v=20261221-1","href":"./weather-winds.html#sea-land","label":"確認問題つきページ"},{"title":"季節風｜大陸と日本海と山のしくみ","video":"./assets/weather-winds/seasonal.mp4?v=20261221-1","href":"./weather-winds.html#seasonal","label":"確認問題つきページ"}]],[3,[{"screen":"moon-phase-explanation","title":"月の満ち欠け：なぜ形が変わる？","label":"GIF・図解"}]]]]].map(([id,field,grades])=><section key={id} id={"explanation-"+id} aria-labelledby={"field-title-"+id} style={{margin:"20px 0 24px",scrollMarginTop:86}}>
            <h2 id={"field-title-"+id} style={{fontSize:"1.35rem",fontWeight:900,borderBottom:"2px solid #2b7785",paddingBottom:4}}>{field}</h2>
            {grades.map(([grade,topics])=><section key={grade} aria-label={field+"・中学"+grade+"年"} style={{marginTop:14}}>
              <h3 style={{fontSize:"1rem",fontWeight:850,marginBottom:6}}>中学{grade}年</h3>
              {topics.map(({title,screen,label,video,href})=><article key={title} style={{border:"1px solid #d5e1e5",borderRadius:10,padding:"9px 11px",marginBottom:8,background:"#fff",minWidth:0}}>
                <h4 style={{fontWeight:800,margin:0,overflowWrap:"anywhere"}}>{title}</h4>
                <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:4,alignItems:"flex-start"}}>
                  {screen&&<Btn onClick={()=>setScr(screen)}>{label}を読む</Btn>}
                  {href&&<a href={href} style={{display:"inline-flex",alignItems:"center",minHeight:44,padding:"0 9px",textDecoration:"underline",color:"#145e70"}}>{label}</a>}
                </div>
                {video&&<details style={{marginTop:4}} onToggle={e=>{if(!e.currentTarget.open)e.currentTarget.querySelector("video")?.pause()}}>
                  <summary style={{cursor:"pointer",fontWeight:750,minHeight:44,display:"list-item",padding:"9px 0",color:"#145e70"}}>動画を見る</summary>
                  <video src={video} controls playsInline preload="none" aria-label={title} style={{width:"100%",maxWidth:360,maxHeight:"70vh",margin:"0 auto 6px",display:"block",borderRadius:8,background:"#152d35"}}/>
                </details>}
              </article>)}
            </section>)}
          </section>)}
          <p><a href="./video-library.html" className="lesson-topic-entry"><span><strong>動画だけをまとめて見る</strong><small>動画一覧を別ページで開く</small></span><span aria-hidden="true">→</span></a></p>
          <p className="text-sm text-slate-600">ほかのテーマは順次制作します。</p>
        </C>
      </Main>
    );
  const latestScienceUpdates = [
    {iso:"2026-12-27",type:"使いやすさ",title:"ホームのメニューを整理",description:"覚える・理解する・説明する問題と、弱点・復習を選べるようにしました。",screen:"study-menu",action:"問題を解く"},
    {iso:"2026-12-27",type:"テスト版・調整中",title:"早押し・考察・記述・復習予約",description:"一問一答の早押し、考察問題、記述問題、復習予定を試せます。",screen:"study-menu",action:"問題を解く"},
    {iso:"2026-12-23",type:"相棒の新機能",title:"中2理科マスター限定のレア相棒",description:"生物・化学・物理・地学のA・B全問テスト8区分を満点にすると、ひみつのレア相棒を解放。図鑑に残り次の育成で迎えられます。",screen:"buddy-room",action:"相棒のすみかへ"},
    {iso:"2026-12-23",type:"相棒の改善",title:"進化した姿の背景と秘密の図鑑を改善",description:"成長イラストの背景を透過。進化先は育て方で決まり、運動系の6競技はランダムに発見するまで秘密です。満点記録や購入品は維持します。",screen:"buddy-room",action:"相棒のすみかへ"},
    {iso:"2026-12-23",type:"相棒の改善",title:"相棒の散歩や住処での動きを改善",description:"相棒が歩いたり、遊びや勉強に向かったりする姿を楽しめます。これまでの満点やチケット、買ったものはそのままです。",screen:"buddy-room",action:"相棒のすみかへ"},
    {iso:"2026-12-23",type:"使いやすさ",title:"理科ホームと学習記録が新しくなりました",description:"同じテストで前回より何問伸びたかを確認して、相棒と次の復習に進もう。",screen:"records",action:"学習記録を見る"},
    {iso:"2026-12-22",type:"新機能",title:"相棒の秘密の進化と図鑑",description:"満点6回で5段階の成長！ オクポンは選んだ行動で10種類の大人に進化します。以前の満点回数・チケットは引き継ぎます。",screen:"buddy-room",action:"相棒のすみかへ"},
    {iso:"2026-12-22",type:"使いやすさ", title:"スマホの戻るボタンに対応",description:"アプリの中で解説や問題の画面を開いたあと、端末の戻るボタンで一つ前の画面へ戻れます。",screen:"explanations",action:"解説を読む"},
    {iso:"2026-12-21",type:"解説動画", title:"20本の解説動画をまとめました",description:"雲・前線・海陸風・季節風、滑車、遺伝など、公開中の20本をまとめました。各小単元からも見られます。",href:"./video-library.html",action:"動画一覧を開く"},
    {iso:"2026-12-21",type:"解説の整理", title:"物理・化学・生物・地学から探せます",description:"「解説を読む」を、分野 → 学年 → 小単元の順に探せるようにしました。",screen:"explanations",action:"分野別の解説を開く"},
  ];
  const latestUpdateCards = (compact = false) => latestScienceUpdates.map(({iso,type,title,description,screen,href,action}) => {
    const [year,month,day] = iso.split("-");
    return <article key={title} className="home-update-item" style={{display:"block",boxSizing:"border-box",marginTop:8,color:"#17343c",background:"#fff",border:"1px solid #c3dadd",padding:"12px 14px",borderRadius:10,width:"100%",textAlign:"left"}}>
      <p style={{margin:0,fontSize:".85rem",color:"#185966"}}><time dateTime={iso}>{compact?"":year+"年"}{Number(month)}月{Number(day)}日</time> ・ {type}</p>
      <h3 style={{fontSize:"1rem",margin:"4px 0",fontWeight:800,overflowWrap:"anywhere"}}>{title}</h3>
      {!compact && <><p style={{margin:"0 0 4px"}}>{description}</p>
      {href ? <a href={href} style={{display:"inline-flex",alignItems:"center",minHeight:44,textDecoration:"underline",color:"#185966"}}>{action}</a> : <Btn onClick={() => setScr(screen)}>{action}</Btn>}</>}
    </article>;
  });
  if (scr === "explanation-updates")
    return (
      <Main>
        <C>
          <header className="science-page-heading">
            <b>{scr === "explanation-updates" ? "サイトの更新情報" : "解説を読む"}</b>
          </header>
          <div>
            <p className="eyebrow">理科一問一答</p>
            <h1 className="text-2xl font-black">サイトの更新情報</h1>
            <p className="text-sm muted">理科サイトで変わったところを、新しい順に紹介します。</p>
          </div>
          <section aria-label="新しくできるようになったこと" style={{margin:"14px 0 22px"}}>
            <h2 className="font-bold">新しくできるようになったこと</h2>
            {latestUpdateCards()}
          </section>
          <section className="explanation-status-list" aria-label="これまでの解説の更新・制作状況">
            <h2 className="font-bold">これまでの解説の更新・制作状況</h2>
            <article><h2>海陸風と季節風 <span className="explanation-state">動画・公開中</span></h2><p>昼夜・季節によって風向が変わる理由を、温度差と気圧配置から解説します。</p><a href="./weather-winds.html">海陸風と季節風の動画を見る</a></article>
            <article>
              <h2>金属と非金属 <span className="explanation-state">{SCIENCE_IS_PREVIEW ? "図解ページ・テスト公開" : "図解ページ・公開中"}</span></h2>
              <p>7つの項目を文章と図で読むページ版を追加しました。</p>
              <Btn onClick={() => setScr("metal-explanation")}>ページ版の解説を読む</Btn>
            </article>
            <article>
              <h2>金属と非金属 <span className="explanation-state">漫画制作済み</span></h2>
              <p>金属光沢・電気伝導性・熱伝導性・展性・延性・例外を7ページで解説。</p>
              <p className="text-sm muted">10月15日更新／アプリでの公開準備中</p>
            </article>
            <article><h2>密度 <span className="explanation-state">{SCIENCE_IS_PREVIEW ? "漫画・テスト公開" : "漫画・公開中"}</span></h2><p>質量・体積から計算・浮沈・気体まで、全9ページ。</p><Btn onClick={() => setScr("density-explanation")}>密度の解説を読む</Btn></article>
            <article><h2>有機物と無機物 <span className="explanation-state">{SCIENCE_IS_PREVIEW ? "漫画・テスト公開" : "漫画・公開中"}</span></h2><p>白い粉の比較・砂糖の加熱と燃焼・分類と例外を全5ページで解説。</p><Btn onClick={() => setScr("organic-explanation")}>有機物と無機物の解説を読む</Btn></article>
            <article><h2>気体の性質と集め方 <span className="explanation-state">{SCIENCE_IS_PREVIEW ? "漫画・テスト公開" : "漫画・公開中"}</span></h2><p>酸素・窒素・二酸化炭素・水素・アンモニア。特徴と実験を全10ページで解説。</p><Btn onClick={() => setScr("gases-explanation")}>気体の解説を読む</Btn></article>
            <article><h2>状態変化と温度 <span className="explanation-state">{SCIENCE_IS_PREVIEW ? "漫画4枚・テスト公開" : "漫画4枚・公開中"}</span></h2><p>導入2枚・水の加熱グラフに「蒸発と沸騰の違い」を追加。表面と内部・温度・身近な例を比較できます。その他の解説は順次追加します。</p><Btn onClick={() => setScr("states-explanation")}>状態変化と温度を読む</Btn></article>
            <article><h2>溶けるしくみ <span className="explanation-state">{SCIENCE_IS_PREVIEW ? "用語1枚・テスト公開" : "用語1枚・公開中"}</span></h2><p>溶質・溶媒・溶液、水溶液、粒子の広がりを表と図で解説。質量・濃度、融解との比較は準備中です。</p><Btn onClick={() => setScr("dissolving-explanation")}>溶けるしくみの解説を読む</Btn></article>
            <article><h2>溶解度と再結晶 <span className="explanation-state">{SCIENCE_IS_PREVIEW ? "概説1枚・テスト公開" : "概説1枚・公開中"}</span></h2><p>溶解度から飽和水溶液・溶け残り、曲線、再結晶へ。水100 gの2つの例を表と図で解説。その他の解説は順次追加します。</p><Btn onClick={() => setScr("solubility-explanation")}>溶解度と再結晶の解説を読む</Btn></article>
            {["純粋な物質と混合物", "混合物の分け方"].map((title) => (
              <article key={title}>
                <h2>{title} <span className="explanation-state is-planned">制作準備中</span></h2>
                <p className="text-sm muted">シナリオ初稿作成済み／漫画はこれから制作します。</p>
              </article>
            ))}
          </section>
        </C>
      </Main>
    );
  if (scr === "buddy-room") return <Main><C><ScienceBuddyRoom onDaily={startDaily} onGameAction={()=>trackLatest("game")} /></C></Main>;
  if (scr === "buzz-training") return <Main><C><BuzzTraining initialGrade={grade} initialField={field} initialLevel={level} onAnswer={()=>trackLatest("question")} onExit={()=>setScr("questions")} /></C></Main>;
  if (scr === "written-training") return <Main><C><WrittenTraining name={name} userGrade={userGrade} cloudUser={cloudUser} onRated={()=>trackLatest("question")} onHome={home} /></C></Main>;
  if (scr === "home") return <Main className="rika-hub-screen"><C>
    <header className="student-header"><div><span className="eyebrow">おくぽんの理科学習</span><h1>理科ホーム</h1></div><button className="rika-hub-setting" aria-label="設定" onClick={()=>setScr("profile")}>⚙</button></header>
    <div className="rika-hub-who"><strong>{userGrade}・{name}さん</strong><span>連続学習 {streak.current}日</span></div>
    <RikaGradeAnnouncementBox cloudUser={cloudUser} profileSaved={profileSaved} allowPopup={true} onStudy={()=>{setQuizType("一問一答");setField("");setLevel("");setDescLevels([]);setScr("questions");}} onWritten={()=>setScr("written-training")}/>
    <nav className="rika-hub-grid" aria-label="メインメニュー">
      {[["study-menu","問題を解く","✎","覚える・理解する・説明する"],["buddy-room","ペットを見る","♡","相棒のすみか"],["ranking-coming-soon","ランキングを見る","🏆","準備中"],["explanation-updates","更新情報を見る","↻","新しい機能"],["upcoming-features","更新予定情報を見る","☆","これからの機能"]].map(([screen,title,icon,sub])=><button key={screen} onClick={()=>setScr(screen)}><span aria-hidden="true" className="rika-hub-icon">{icon}</span><strong>{title}</strong><small>{sub}</small></button>)}
    </nav>
    <nav className="rika-hub-footer" aria-label="ほかのアプリ"><a href={okuponHomeUrl}>オクポンHP</a><a href={mathHomeUrl}>数学</a><a href={SCIENCE_IS_PREVIEW?"https://city-life-puzzle-20261227.oishi-okinawa-soba.chatgpt.site":"./school-okupon.html"}>オクポンツクール</a></nav>
    <RikaReviewHome alerts={reviewAlerts} onStart={openReviewAlert} showPlans={false}/>
  </C></Main>;
  if (scr === "study-menu") return <Main><C><header className="student-header"><div><span className="eyebrow">学習メニュー</span><h1>問題を解く</h1></div></header>
<nav className="paths wt-purpose-home" aria-label="学習メニュー">
<button onClick={()=>{setQuizType("一問一答");setField("");setLevel("");setDescLevels([]);setScr("questions");}}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d="M4 16L16 4Q18 2 20 4T20 8L8 20L3 21Z M14 6L18 10M4 16L8 20"/></svg><strong>一問一答</strong><small>覚える</small></button>
<button onClick={()=>{setQuizType("記述対策");setField("");setLevel("");setDescLevels([]);setScr("consideration-questions");}}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18H15M10 22H14M8 16Q3 10 7 5Q12 1 17 5Q21 10 16 16"/></svg><strong>考察問題</strong><small>理解する</small><small>※テスト版・調整中</small></button>
<button onClick={()=>setScr("written-training")}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3H17L21 7V21H3V3Z M7 12H17 M7 16H15 M17 3V7H21"/></svg><strong>記述問題</strong><small>説明する</small><small>※テスト版・調整中</small></button></nav>

    <nav className="paths wt-secondary-home rika-study-priority" aria-label="弱点・復習">
    <button onClick={()=>setScr("weak-practice")}><strong>弱点を解く</strong><small>苦手な単元</small></button>
    <button onClick={()=>setScr("review-plans")}><strong>復習する</strong><small>今日の5問・復習予定</small></button>
    </nav>
<nav className="paths wt-secondary-home" aria-label="その他の学習メニュー">
<button onClick={()=>setScr("explanations")}><strong>解説を読む</strong><small>図解・動画</small></button>
<button onClick={()=>setScr("records")}><strong>学習記録</strong><small>成績・進捗</small></button>
<button onClick={()=>{setQuizType("練習問題");setGrade("中1");setField("");setLevel("");setScr("practice-questions");}}><strong>従来の練習問題</strong><small>応用練習</small></button></nav>

  <RikaGradeAnnouncementBox cloudUser={cloudUser} profileSaved={profileSaved} allowPopup={false} onStudy={()=>{setQuizType("一問一答");setField("");setLevel("");setDescLevels([]);setScr("questions");}} onWritten={()=>setScr("written-training")}/>
  </C></Main>;
  if (scr === "weak-practice") {
    const advice=buddyLearningAdvice(records,name,userGrade);
    return <Main><C><h1 className="text-2xl font-black">弱点を解く</h1>
      {advice.weak?<><p>{buddyUnitLabel(advice.weak.unit)}{advice.weak.topic?"・"+advice.weak.topic:""}：{advice.weak.score}/{advice.weak.total}問</p><Btn onClick={()=>openBuddyReview(advice.weak)}>この単元を解く</Btn></>:<p>まだ弱点として判定できる単元はありません。</p>}
      <Btn onClick={()=>setScr("records")}>学習記録を見る</Btn>
    </C></Main>;
  }
  if (scr === "review-plans") return <Main><C><h1 className="text-2xl font-black">復習する</h1>{wrongs.length>0&&<Btn onClick={review}>直前に間違えた問題を解く（{wrongs.length}問）</Btn>}<Btn onClick={startDaily}>今日の5問を解く</Btn><RikaReviewHome alerts={reviewAlerts} onStart={openReviewAlert}/></C></Main>;
  if (scr === "ranking-coming-soon") return <Main><C><h1 className="text-2xl font-black">ランキング</h1><p>準備中です。</p></C></Main>;
  if (scr === "upcoming-features") return <Main><C><RikaUpcomingFeatures/></C></Main>;
  if (questionRouteType) return <Main><C><header className="student-header"><div><span className="eyebrow">学習メニュー</span><h1>{questionRouteType==="一問一答"?"一問一答｜覚える":questionRouteType==="記述対策"?"考察問題｜理解する":"従来の練習問題"}</h1></div></header>
<Catalog
            onBuzz={()=>setScr("buzz-training")}
            quizType={questionRouteType}
            setQuizType={setQuizType}
            solveMode={solveMode}
            testQuota={testQuota}
            setSolveMode={setSolveMode}
            grade={grade}
            setGrade={setGrade}
            field={field}
            setField={setField}
            level={level}
            setLevel={setLevel}
            descLevels={descLevels}
            setDescLevels={setDescLevels}
            unit={unit}
            unitRecs={unitRecs}
            order={order}
            setOrder={setOrder}
            begin={begin}
          />
    <HomeLinks home={home}/>
  </C></Main>;
  if (scr === "soon")
    return (
      <Main>
        <C>
          <div className="text-center space-y-4">
            <div className="text-5xl">🚧</div>
            <h1 className="text-3xl font-bold">Coming Soon</h1>
            <p>この学年・分野・問題タイプはまだ追加されていません。</p>
            <HomeLinks home={home} />
          </div>
        </C>
      </Main>
    );
  if (scr === "ready")
    return (
      <Main>
        <C>
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold">準備画面</h1>
            <p className="text-sm text-slate-500">内容を確認して、スタートを押してください。</p>
            {buddyFocus&&<div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3"><b>小単元集中復習：{buddyFocus}（{qs.length}問）</b><p className="text-xs">復習専用です。満点チケット・正式な評価には加算されません。</p></div>}
            <ReadyInfo
              qs={qs}
              quizType={quizType}
              solveMode={solveMode}
              grade={grade}
              field={field}
              level={level}
              descLevels={descLevels}
              target={target}
              bestPerfect={buddyFocus?0:bestPerfect}
              dailyMode={dailyMode}
            />
            {solveMode==="テストモード" && !reviewMode && !dailyMode && <TestQuotaNotice quota={testQuota} />}
            {attemptMessage && <p className="test-attempt-alert" role="alert">{attemptMessage}</p>}
            <div className="grid grid-cols-1 gap-3">
              <Btn
                disabled={startingTest || (solveMode==="テストモード" && !reviewMode && !dailyMode && testQuota.blocked)}
                onClick={startQuiz}
                kind="main"
              >
                スタート
              </Btn>
              <HomeLinks home={home} />
            </div>
          </div>
        </C>
      </Main>
    );
  if (scr === "quiz")
    return (
      <Main className="quiz-screen">
        <C>
          {storageWarning && <div className="storage-alert" role="alert">{storageWarning}</div>}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="quiz-title text-2xl font-black">
                {dailyMode
                  ? "今日の5問"
                  : quizType === "記述対策"
                    ? "理科 考察問題"
                    : quizType === "練習問題"
                      ? "理科 練習"
                      : "理科 一問一答"}
              </h1>
              {quizType==="記述対策"&&<small className="text-xs text-slate-500">※テスト版・調整中</small>}
              <p className="quiz-sub text-slate-500">
                {dailyMode
                  ? "弱点優先・5問・練習モード"
                  : quizType === "記述対策"
                    ? `${grade || "中1"}・${field || "未選択"}・考察問題・${solveMode}・${descLevels.join(" / ")}`
                    : quizType === "練習問題"
                      ? `${grade || "中1"}・${field || "未選択"}・練習・${solveMode}・${level || "未選択"}`
                      : `${grade}・${field}・${level}問題・${solveMode}`}
              </p>
            </div>
            <Btn
              onClick={() => {
                if (
                  !confirm(
                    "学習を中断してホームに戻りますか？今回の途中の回答は保存されません。過去の学習記録は残ります。",
                  )
                )
                  return;
                setStart(null);
                home();
              }}
              className="quiz-home"
            >
              理科ホームへ
            </Btn>
          </div>
          {cur && (
            <>
              <div className="quiz-info flex justify-between text-sm">
                <div>
                  <span className="quiz-badge rounded-xl bg-slate-100 px-3 py-1">{cur.unit}</span>{" "}
                  <span className="quiz-badge rounded-xl border px-3 py-1">第{cur.no}問</span>
                </div>
                <div className="text-right">
                  <div>
                    進行 {i + 1}/{qs.length}
                  </div>
                  <div>
                    回答済み {answered}/{qs.length}
                  </div>
                  <b className={sec > target ? "text-red-600" : "text-sky-600"}>
                    {tm(sec)} / 目標 {tm(target)}
                  </b>
                  <div className="text-xs font-bold text-amber-700">
                    全問正解ベスト{" "}
                    {dailyMode ? "対象外" : bestPerfect ? tm(bestPerfect) : "まだなし"}
                  </div>
                </div>
              </div>
              <progress
                className="quiz-progress"
                aria-label="回答の進み具合"
                value={answered}
                max={qs.length}
              />
              <Box className="quiz-question">
                <span className="question-number" aria-hidden="true">Q{String(i + 1).padStart(2,"0")}</span>
                <p className="text-xl font-bold leading-relaxed"><ScienceText>{cur.question}</ScienceText></p>
              </Box>
              <p id="choice-instructions" className="choice-instructions" aria-live="polite">{selected ? "同じ答えをもう一度タップで確定" : "答えを選んで、もう一度タップで確定"}</p>
              <div className={`quiz-choice-grid grid grid-cols-1 sm:grid-cols-2 gap-3 ${cur.choices.every((c) => c.length <= 10) ? "short-choices" : ""}`}>
                {cur.choices.map((c) => (
                  <Btn
                    key={c}
                    onClick={() => choose(c)}
                    disabled={!!picked}
                    kind={(picked || selected) === c ? "main" : ""}
                    className="quiz-choice"
                    aria-pressed={(picked || selected) === c}
                    aria-describedby="choice-instructions"
                  >
                    <span className="choice-marker" aria-hidden="true">
                      {["ア", "イ", "ウ", "エ"][cur.choices.indexOf(c)]}
                    </span>
                    <span><ScienceText>{c}</ScienceText></span>
                  </Btn>
                ))}
              </div>
              {solveMode === "練習モード" && picked && (
                picked === cur.answer ? (
                  <div className="test-correct" role="status" aria-label="正解。1秒後に次へ。表示中は時間を計測しません。"><span className="correct-symbol" aria-hidden="true">〇</span><span className="correct-caption">1秒後に次へ・表示中は計測停止</span></div>
                ) : (
                  <button type="button" className="test-feedback-overlay" onClick={next} autoFocus aria-label="不正解。画面をタップして次へ進む">
                    <div className="test-feedback-card">
                      <div className="text-2xl font-black"><span className="text-red-700" aria-hidden="true">× </span>確認。</div>
                      <div className="feedback-question">
                        <p className="feedback-question-label">問題</p>
                        <p><ScienceText>{cur.question}</ScienceText></p>
                      </div>
                      <p>あなたの答え：<ScienceText>{picked}</ScienceText></p>
                      <p>正しい答え：<b className="text-green-700"><ScienceText>{cur.answer}</ScienceText></b></p>
                      <p><ScienceText>{cur.explanation}</ScienceText></p>
                      <div className="font-bold text-sky-700">画面をタップして{i + 1 >= qs.length ? "結果を見る" : "次へ"}</div>
                    </div>
                  </button>
                )
              )}
            </>
          )}
        </C>
      </Main>
    );
  if (scr === "result") {
    const u = hist[0] ? `${hist[0].grade}${hist[0].field}${hist[0].level || "A"}` : unit,
      rs = rec(records, u);
    return (
      <Main>
        <C>
          <div className="space-y-3">
            <h1 className="text-2xl font-black">{dailyMode ? "今日の5問 結果" : "結果"}</h1>
            {buddyFocus&&<p className="rounded-xl bg-emerald-50 p-2 text-sm">小単元集中復習：{buddyFocus}（正式評価・チケット対象外）</p>}
            {!result?.saveFailed && <HomeLinks home={home} />}
          </div>
          {storageWarning && (
            <div className="storage-alert" role="alert">
              <p>{storageWarning}</p>
              {result?.saveFailed && <Btn onClick={retryResultSave}>この結果をもう一度保存</Btn>}
            </div>
          )}
          {result?.score === result?.total && result?.total > 0 && (
            <>
              <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
                {fw.map((p) => (
                  <div
                    key={p.id}
                    className="absolute text-4xl animate-bounce"
                    style={{ left: p.left, top: p.top, animationDelay: p.delay }}
                  >
                    🎆
                  </div>
                ))}
              </div>
              <Box>
                <div className="text-5xl">🎉🎆🎊</div>
                <div className="text-3xl font-black text-orange-600">さすが！おめでとう！</div>
                <div className="font-bold text-yellow-700">満点すごい！！完璧！！💮</div>
                {buddyCurrent().earned.includes("quiz:"+sessionId.current) && <p className="buddy-ticket-reward">満点チケット ＋1枚</p>}
              </Box>
            </>
          )}
          <Box>
            <div className="text-4xl font-black">
              {result?.score ?? 0}/{result?.total ?? 0}
            </div>
            <div>正答率 {result?.total ? Math.round((result.score / result.total) * 100) : 0}%</div>
            <div className="text-xl font-bold text-orange-600">{result?.praise}</div>
            <b className={finalSec > target ? "text-red-600" : "text-sky-600"}>
              時間 {tm(finalSec)} / 目標 {tm(target)}
            </b>
            <div className="text-xs font-bold text-amber-700">
              全問正解ベスト {dailyMode ? "対象外" : bestPerfect ? tm(bestPerfect) : "まだなし"}
            </div>
            <div className="text-xs text-slate-500">
              {result?.saveFailed
                ? "この結果はまだ保存されていません"
                : result?.saved === false
                  ? "この結果はまだ保存されていません"
                  : "学習記録を保存しました"}
            </div>
          </Box>
          {!result?.saveFailed&&<RikaReviewBooking snapshot={result?.reviewSnapshot||null} alerts={reviewAlerts}/>}
          {quizType==="一問一答"&&hist.length>0&&<ScienceBuddyResultCard summary={buddyResultAdvice(hist)} onReview={!result?.saveFailed&&wrongs.length?review:null}/>}
          <Box>
            <b>{dailyMode ? "今回出た単元の記録" : `${u}の過去5回`}</b>
            <div className="text-xs text-slate-500">
              {dailyMode ? "今日の5問は各単元の履歴にも反映されます。" : det(u)}
            </div>
            {rs.length ? <Row records={rs.slice(0, 5)} /> : <p>まだ保存履歴はありません。</p>}
          </Box>
          <div className="space-y-3">
            <h2 className="text-lg font-bold">全問題の結果</h2>
            {hist.map((a, n) => (
              <div
                key={`${k(a)}-${n}`}
                className={`rounded-2xl p-4 border ${a.correct ? "bg-sky-50 border-sky-200" : "bg-red-50 border-red-200"}`}
              >
                <div className="text-sm text-slate-500">
                  第{a.no}問 {a.unit}
                </div>
                <b><ScienceText>{a.question}</ScienceText></b>
                <div>
                  選んだ答え：
                  <b className={a.correct ? "text-sky-700" : "text-red-700"}><ScienceText>{a.selected}</ScienceText></b>
                </div>
                <div>
                  正しい答え：<b className="text-green-700"><ScienceText>{a.answer}</ScienceText></b>
                </div>
                {!a.correct && <p className="text-sm"><ScienceText>{a.explanation}</ScienceText></p>}
                {a.grade === "中1" && a.field === "化学" && SOLUBILITY_QUESTION_SECTIONS[a.level+"-"+a.no] && <Btn onClick={() => {setScr("solubility-explanation");const url=new URL(location.href);url.hash="solubility-summary-"+SOLUBILITY_QUESTION_SECTIONS[a.level+"-"+a.no];history.replaceState(history.state,"",url.pathname+url.search+url.hash);}}>溶解度と再結晶の解説で確かめる</Btn>}
                {a.grade === "中1" && a.field === "化学" && DISSOLVING_QUESTION_SECTIONS[a.level+"-"+a.no] && <Btn onClick={() => {setScr("dissolving-explanation");const url=new URL(location.href);url.hash="dissolving-summary-"+DISSOLVING_QUESTION_SECTIONS[a.level+"-"+a.no];history.replaceState(history.state,"",url.pathname+url.search+url.hash);}}>溶けるしくみの解説で確かめる</Btn>}
                {a.grade === "中1" && a.field === "化学" && STATES_INTRO_QUESTION_SECTIONS[a.level+"-"+a.no] && <Btn onClick={() => {setScr("states-explanation");const url=new URL(location.href);url.hash="states-summary-"+STATES_INTRO_QUESTION_SECTIONS[a.level+"-"+a.no];history.replaceState(history.state,"",url.pathname+url.search+url.hash);}}>状態変化と温度の解説で確かめる</Btn>}
                {a.grade === "中1" && a.field === "化学" && ((a.level === "A" && a.no >= 6 && a.no <= 13) || (a.level === "B" && a.no >= 6 && a.no <= 16)) && <Btn onClick={() => setScr("gases-explanation")}>気体の解説で確かめる</Btn>}
                {a.grade === "中1" && a.field === "化学" && a.level === "A" && a.no === 3 && <Btn onClick={() => setScr("density-explanation")}>密度の解説で確かめる</Btn>}
                {a.grade === "中1" && a.field === "化学" && ((a.level === "A" && [4,5].includes(a.no)) || (a.level === "B" && a.no === 1)) && <Btn onClick={() => setScr("organic-explanation")}>有機物と無機物の解説で確かめる</Btn>}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Btn onClick={reviewAlertReplay.current?()=>openReviewAlert(reviewAlertReplay.current):dailyMode ? startDaily : begin} disabled={result?.saveFailed} kind="main">
              もう一度やる
            </Btn>
            <Btn onClick={review} disabled={result?.saveFailed || !wrongs.length}>
              間違えた問題だけ復習
            </Btn>
          </div>
        </C>
      </Main>
    );
  }
  if (scr === "records") {
    return (
      <Main>
        <C>
          <ScienceBuddyLearningCard advice={buddyLearningAdvice(records,name,userGrade)} onReview={openBuddyReview} />
          <StudyLog key={rg} records={records} grade={rg} setGrade={setRg} streak={streak} onPractice={openBuddyReview} onChoose={()=>{if(rg!=="全学年")setGrade(rg);setScr("questions")}} home={home}/>
</C>
      </Main>
    );
  }
  return null;
}
function Main({ children, className = "", buddyScreen }) {
  const navigation = React.useContext(ScienceNavigation);
  const buddyDock=React.useRef(null);
  React.useLayoutEffect(()=>{
    const node=buddyDock.current;
    if(!node)return;
    const reserve=()=>node.parentElement.style.setProperty("--study-buddy-dock-space",Math.ceil(node.getBoundingClientRect().height+16)+"px");
    reserve();
    if(typeof ResizeObserver==="undefined")return;
    const observer=new ResizeObserver(reserve);
    observer.observe(node);
    return ()=>observer.disconnect();
  },[]);
  return (
    <>
      <div className={`science-main min-h-screen flex items-center justify-center p-4 sm:p-6 ${className}`}>
        <div className="science-page-content">
          {SCIENCE_IS_PREVIEW && <aside className="science-preview-banner" aria-label="テスト版のお知らせ"><strong>テスト版</strong><span>操作確認用／学習記録は本番と別保存</span></aside>}
          {children}
        </div>
      </div>
      <nav ref={buddyDock} className="science-bottom-nav" aria-label="画面下の移動ボタン">
        <ScienceBuddy screen={buddyScreen||navigation.scr} />
        {SCIENCE_IS_PREVIEW && <p className="science-preview-nav-label">テスト版・本番の記録には反映されません</p>}
        {navigation.scr!=="home" && <div className="science-bottom-nav-inner">
          <Btn kind="main" onClick={navigation.goBack} disabled={navigation.scr === "home"}>{(Object.hasOwn(ANIMATION_LESSONS,navigation.scr)||["density-explanation","organic-explanation","gases-explanation","states-explanation","dissolving-explanation","solubility-explanation"].includes(navigation.scr)) ? (navigation.previousScreen==="result"?"← 結果へ":navigation.previousScreen==="explanations"?"← 解説一覧へ":navigation.previousScreen==="explanation-updates"?"← 更新情報へ":"← ホームへ") : "← 戻る"}</Btn>
          <Btn onClick={navigation.goHome} disabled={navigation.scr === "home"}>理科ホーム</Btn>
        </div>}
</nav>
</>
  );
}
function Box({ children, className = "" }) {
  return (
    <div className={`app-card rounded-2xl p-4 text-center space-y-2 ${className}`}>{children}</div>
  );
}

const root = document.getElementById("root");
if (ReactDOM.createRoot) {
  ReactDOM.createRoot(root).render(<App />);
} else {
  ReactDOM.render(<App />, root);
}
