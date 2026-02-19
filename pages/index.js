import { useState, useEffect, useRef } from "react";
import Head from "next/head";

const scoreColor = (s) => s >= 75 ? "#00FFA3" : s >= 50 ? "#FFB800" : "#FF3D3D";
const gradeColor = (g) => ({ A:"#00FFA3", B:"#00D4FF", C:"#FFB800", D:"#FF7A00", F:"#FF3D3D" }[g] || "#fff");
const decisionColor = (d) => {
  if (!d) return "#fff";
  if (d.includes("STRONG HIRE")) return "#00FFA3";
  if (d.includes("HIRE")) return "#00D4FF";
  if (d.includes("MAYBE")) return "#FFB800";
  return "#FF3D3D";
};
const typeTag = { behavioral:"BEH", technical:"TEC", situational:"SIT", curveball:"⚡ CURVE" };
const typeColor = { behavioral:"#818CF8", technical:"#00D4FF", situational:"#FFB800", curveball:"#FF3D3D" };

const css = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
*{margin:0;padding:0;box-sizing:border-box;}
:root{
  --bg:#03040A;--surface:#080C16;--surface2:#0C1220;
  --border:#0F1F3D;--border2:#1A3060;
  --cyan:#00D4FF;--green:#00FFA3;--red:#FF3D3D;--yellow:#FFB800;--purple:#818CF8;
  --white:#E8F0FF;--muted:#3A4A6B;--muted2:#5A6E99;
}
body{background:var(--bg);color:var(--white);font-family:'Space Grotesk',sans-serif;min-height:100vh;overflow-x:hidden;}
body::before{
  content:'';position:fixed;inset:0;
  background-image:linear-gradient(rgba(0,212,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,.03) 1px,transparent 1px);
  background-size:40px 40px;pointer-events:none;z-index:0;
}
.wrap{max-width:880px;margin:0 auto;padding:48px 24px 100px;position:relative;z-index:1;}

/* SYS BAR */
.sys-bar{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border);margin-bottom:48px;}
.sys-id{font-family:'Space Mono',monospace;font-size:10px;color:var(--muted2);letter-spacing:.2em;}
.sys-status{display:flex;align-items:center;gap:8px;font-family:'Space Mono',monospace;font-size:10px;color:var(--green);}
.sys-dot{width:6px;height:6px;border-radius:50%;background:var(--green);animation:blink 1.4s infinite;}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}

/* SETUP */
.hero{margin-bottom:48px;}
.hero-eyebrow{font-family:'Space Mono',monospace;font-size:10px;letter-spacing:.3em;color:var(--cyan);text-transform:uppercase;margin-bottom:20px;display:flex;align-items:center;gap:10px;}
.hero-eyebrow::before{content:'▶';font-size:8px;}
.hero-title{font-size:clamp(52px,9vw,96px);font-weight:700;line-height:.9;letter-spacing:-.03em;margin-bottom:24px;}
.hero-title .accent{display:block;background:linear-gradient(90deg,var(--cyan),var(--purple));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
.hero-sub{font-size:15px;color:var(--muted2);line-height:1.8;max-width:520px;font-weight:300;}
.input-label{font-family:'Space Mono',monospace;font-size:10px;letter-spacing:.2em;color:var(--cyan);text-transform:uppercase;margin-bottom:12px;display:flex;align-items:center;gap:8px;}
.input-label::before{content:'//';color:var(--muted);}
textarea{background:var(--surface);border:1px solid var(--border2);color:var(--white);font-family:'Space Mono',monospace;font-size:12px;line-height:1.9;padding:20px;width:100%;min-height:180px;resize:vertical;outline:none;transition:border-color .2s,box-shadow .2s;}
textarea:focus{border-color:var(--cyan);box-shadow:0 0 0 1px var(--cyan),0 0 20px rgba(0,212,255,.08);}
textarea::placeholder{color:var(--muted);}
.btn-launch{width:100%;padding:20px;background:linear-gradient(135deg,var(--cyan),var(--purple));color:#000;font-family:'Space Grotesk',sans-serif;font-size:16px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border:none;cursor:pointer;transition:opacity .2s,transform .1s;position:relative;overflow:hidden;}
.btn-launch::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent 30%,rgba(255,255,255,.15) 50%,transparent 70%);transform:translateX(-100%);transition:transform .4s;}
.btn-launch:hover::before{transform:translateX(100%);}
.btn-launch:hover:not(:disabled){opacity:.9;transform:translateY(-1px);}
.btn-launch:disabled{opacity:.3;cursor:not-allowed;}

/* LOADING */
.loading{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:60vh;gap:24px;}
.loading-ring{width:64px;height:64px;border-radius:50%;border:2px solid var(--border2);border-top-color:var(--cyan);animation:spin .8s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}
.loading-text{font-family:'Space Mono',monospace;font-size:11px;color:var(--muted2);letter-spacing:.2em;text-transform:uppercase;}

/* INTERVIEW */
.room{animation:fadeUp .4s ease;}
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
.progress-track{height:1px;background:var(--border);margin-bottom:12px;position:relative;}
.progress-fill{height:100%;background:linear-gradient(90deg,var(--cyan),var(--purple));transition:width .5s cubic-bezier(.4,0,.2,1);box-shadow:0 0 8px rgba(0,212,255,.4);}
.progress-meta{display:flex;justify-content:space-between;font-family:'Space Mono',monospace;font-size:10px;color:var(--muted2);margin-bottom:32px;}
.q-card{background:var(--surface);border:1px solid var(--border2);padding:36px;margin-bottom:20px;position:relative;overflow:hidden;}
.q-card::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--cyan),transparent);}
.q-meta{display:flex;align-items:center;gap:12px;margin-bottom:24px;}
.q-num{font-family:'Space Mono',monospace;font-size:11px;color:var(--muted2);letter-spacing:.1em;}
.q-badge{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.15em;padding:3px 10px;border:1px solid;}
.q-text{font-size:clamp(20px,3.5vw,28px);font-weight:600;line-height:1.3;}
.hint-btn{font-family:'Space Mono',monospace;font-size:10px;color:var(--muted2);letter-spacing:.1em;background:none;border:none;cursor:pointer;text-transform:uppercase;margin-top:20px;display:flex;align-items:center;gap:6px;transition:color .2s;}
.hint-btn:hover{color:var(--yellow);}
.hint-box{background:rgba(255,184,0,.05);border:1px solid rgba(255,184,0,.2);border-left:2px solid var(--yellow);padding:14px 18px;font-size:13px;color:#a89060;line-height:1.7;margin-top:12px;}
.answer-card{background:var(--surface2);border:1px solid var(--border);padding:24px;margin-bottom:16px;}
.answer-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;}
.answer-label{font-family:'Space Mono',monospace;font-size:10px;color:var(--muted2);letter-spacing:.2em;text-transform:uppercase;}
.mic-btn{display:flex;align-items:center;gap:6px;padding:8px 14px;background:transparent;border:1px solid var(--border2);color:var(--muted2);font-family:'Space Mono',monospace;font-size:10px;letter-spacing:.1em;cursor:pointer;transition:all .2s;}
.mic-btn:hover{border-color:var(--cyan);color:var(--cyan);}
.mic-btn.recording{border-color:var(--red);color:var(--red);animation:pulse-border 1s infinite;}
@keyframes pulse-border{0%,100%{box-shadow:0 0 0 0 rgba(255,61,61,.4)}50%{box-shadow:0 0 0 4px rgba(255,61,61,0)}}
textarea.answer-input{min-height:140px;border-color:var(--border);background:var(--bg);}
.char-count{font-family:'Space Mono',monospace;font-size:10px;color:var(--muted);text-align:right;margin-top:8px;}
.btn-submit{width:100%;padding:18px;background:transparent;color:var(--cyan);font-family:'Space Grotesk',sans-serif;font-size:15px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;border:1px solid var(--cyan);cursor:pointer;transition:all .2s;}
.btn-submit:hover:not(:disabled){background:rgba(0,212,255,.08);box-shadow:0 0 20px rgba(0,212,255,.15);}
.btn-submit:disabled{opacity:.3;cursor:not-allowed;}

/* FEEDBACK */
.feedback{background:var(--surface);border:1px solid var(--border2);margin-top:20px;animation:fadeUp .35s ease;overflow:hidden;}
.feedback-top{padding:28px 32px;background:linear-gradient(135deg,rgba(0,212,255,.04),rgba(129,140,248,.04));border-bottom:1px solid var(--border);display:flex;align-items:flex-start;gap:32px;}
@media(max-width:600px){.feedback-top{flex-direction:column;gap:16px;}}
.feedback-score-num{font-family:'Space Mono',monospace;font-size:64px;font-weight:700;line-height:1;text-align:center;}
.feedback-grade-badge{display:inline-block;padding:4px 12px;font-family:'Space Mono',monospace;font-size:11px;font-weight:700;border:1px solid;margin-top:8px;}
.feedback-verdict{font-size:18px;font-weight:600;line-height:1.4;margin-bottom:16px;}
.tag{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.15em;padding:3px 10px;border:1px solid var(--border2);color:var(--muted2);display:inline-block;margin-right:8px;}
.feedback-body{padding:24px 32px;}
.fb-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px;}
@media(max-width:600px){.fb-grid{grid-template-columns:1fr;}}
.fb-cell{background:var(--surface2);padding:18px;}
.fb-label{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.2em;text-transform:uppercase;margin-bottom:10px;}
.fb-text{font-size:13px;line-height:1.7;color:#8090B0;}
.ideal-strip{background:rgba(0,255,163,.04);border:1px solid rgba(0,255,163,.15);border-left:2px solid var(--green);padding:16px 20px;}
.ideal-label{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:var(--green);margin-bottom:8px;}
.ideal-text{font-size:13px;line-height:1.7;color:#608070;}
.btn-next{width:100%;padding:18px;margin-top:16px;background:linear-gradient(135deg,var(--cyan),var(--purple));color:#000;font-family:'Space Grotesk',sans-serif;font-size:15px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border:none;cursor:pointer;transition:opacity .2s;}
.btn-next:hover{opacity:.88;}

/* REPORT */
.report{animation:fadeUp .5s ease;}
.report-header{text-align:center;padding:56px 24px;margin-bottom:16px;background:var(--surface);border:1px solid var(--border2);position:relative;overflow:hidden;}
.report-header::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--cyan),var(--purple),transparent);}
.report-label{font-family:'Space Mono',monospace;font-size:10px;letter-spacing:.3em;color:var(--muted2);text-transform:uppercase;margin-bottom:20px;}
.report-decision{font-size:clamp(32px,7vw,72px);font-weight:700;line-height:1;letter-spacing:-.02em;margin-bottom:16px;}
.report-score-line{font-family:'Space Mono',monospace;font-size:13px;color:var(--muted2);margin-bottom:20px;}
.report-reason{font-size:15px;color:#6070A0;line-height:1.8;max-width:560px;margin:0 auto;}
.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px;}
@media(max-width:600px){.metrics{grid-template-columns:repeat(2,1fr);}}
.metric{background:var(--surface);border:1px solid var(--border);padding:20px 16px;text-align:center;}
.metric-val{font-family:'Space Mono',monospace;font-size:32px;font-weight:700;}
.metric-label{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted2);margin-top:8px;}
.str-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;}
@media(max-width:600px){.str-grid{grid-template-columns:1fr;}}
.rep-section{background:var(--surface);border:1px solid var(--border);padding:24px;margin-bottom:10px;}
.rep-label{font-family:'Space Mono',monospace;font-size:10px;letter-spacing:.2em;text-transform:uppercase;margin-bottom:16px;}
.rep-text{font-size:14px;line-height:1.8;color:#6070A0;}
.improvements{list-style:none;}
.improvements li{display:flex;gap:14px;margin-bottom:12px;font-size:13px;line-height:1.7;color:#6070A0;}
.imp-n{font-family:'Space Mono',monospace;font-size:10px;color:var(--cyan);min-width:24px;margin-top:2px;}
.qb-row{display:flex;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid var(--border);}
.qb-row:last-child{border:none;}
.qb-n{font-family:'Space Mono',monospace;font-size:11px;color:var(--muted);min-width:24px;}
.qb-q{font-size:13px;color:#6070A0;flex:1;}
.qb-grade{font-family:'Space Mono',monospace;font-size:13px;font-weight:700;}
.qb-score{font-family:'Space Mono',monospace;font-size:11px;color:var(--muted2);}
.notes-box{background:rgba(255,61,61,.04);border:1px solid rgba(255,61,61,.15);border-left:2px solid var(--red);padding:20px 24px;font-family:'Space Mono',monospace;font-style:italic;font-size:13px;line-height:1.9;color:#804040;}
.restart-btn{width:100%;padding:16px;background:transparent;color:var(--muted2);font-family:'Space Mono',monospace;font-size:10px;letter-spacing:.2em;text-transform:uppercase;border:1px solid var(--border);cursor:pointer;margin-top:20px;transition:all .2s;}
.restart-btn:hover{border-color:var(--cyan);color:var(--cyan);}
.built-by{text-align:center;margin-top:48px;font-family:'Space Mono',monospace;font-size:10px;color:var(--muted);letter-spacing:.15em;text-transform:uppercase;}
.built-by a{color:var(--muted2);text-decoration:none;transition:color .2s;}
.built-by a:hover{color:var(--cyan);}
.err{background:rgba(255,61,61,.08);border:1px solid rgba(255,61,61,.3);color:var(--red);padding:14px 18px;font-family:'Space Mono',monospace;font-size:12px;margin-bottom:16px;}
`;

export default function InterviewSim() {
  const [phase, setPhase] = useState("setup");
  const [jobDesc, setJobDesc] = useState("");
  const [interview, setInterview] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [evaluations, setEvaluations] = useState([]);
  const [currentEval, setCurrentEval] = useState(null);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [recording, setRecording] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SR();
      rec.continuous = true; rec.interimResults = true; rec.lang = "en-US";
      rec.onresult = (e) => {
        const t = Array.from(e.results).map(r => r[0].transcript).join(" ");
        setAnswer(t);
      };
      rec.onend = () => setRecording(false);
      recognitionRef.current = rec;
    }
  }, []);

  const toggleMic = () => {
    if (!recognitionRef.current) return;
    if (recording) { recognitionRef.current.stop(); setRecording(false); }
    else { setAnswer(""); recognitionRef.current.start(); setRecording(true); }
  };

  const startInterview = async () => {
    setError(""); setLoadingMsg("Analyzing job description..."); setPhase("loading");
    try {
      const res = await fetch("/api/generate", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ jobDesc }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setInterview(data); setPhase("interview");
    } catch(e) { setError("Failed to generate questions. Try again."); setPhase("setup"); }
  };

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    if (recording) { recognitionRef.current?.stop(); setRecording(false); }
    setLoadingMsg("Evaluating your answer..."); setPhase("evaluating");
    const q = interview.questions[current];
    try {
      const res = await fetch("/api/evaluate", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ question:q.question, answer, type:q.type, what_they_want:q.what_they_want, role:interview.role }) });
      const data = await res.json();
      setCurrentEval(data); setEvaluations(prev => [...prev, data]); setPhase("interview");
    } catch(e) { setError("Evaluation failed."); setPhase("interview"); }
  };

  const nextQuestion = async () => {
    setCurrentEval(null); setAnswer(""); setShowHint(false);
    if (current + 1 >= interview.questions.length) {
      setLoadingMsg("Compiling your report..."); setPhase("loading");
      try {
        const res = await fetch("/api/report", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ role:interview.role, evaluations, questions:interview.questions }) });
        const data = await res.json();
        setReport(data); setPhase("report");
      } catch(e) { setError("Report failed."); setPhase("interview"); }
    } else { setCurrent(c => c + 1); }
  };

  const restart = () => {
    setPhase("setup"); setJobDesc(""); setInterview(null);
    setCurrent(0); setAnswer(""); setEvaluations([]);
    setCurrentEval(null); setReport(null); setError("");
  };

  const q = interview?.questions[current];
  const progress = interview ? ((current + (currentEval ? 1 : 0)) / interview.questions.length) * 100 : 0;

  return (
    <>
      <Head>
        <title>AI Interview Simulator · K.AI Labs</title>
        <meta name="description" content="The most honest interview practice you'll ever get. Face 6 real questions, get scored on every answer." />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
      </Head>
      <style>{css}</style>

      <div className="wrap">
        <div className="sys-bar">
          <div className="sys-id">K.AI LABS // INTERVIEW.SIM v2.0</div>
          <div className="sys-status"><div className="sys-dot" />SYSTEM ONLINE</div>
        </div>

        {/* SETUP */}
        {phase === "setup" && (
          <div style={{animation:"fadeUp .5s ease"}}>
            <div className="hero">
              <div className="hero-eyebrow">AI-Powered Interview Training</div>
              <div className="hero-title">
                THE MOST
                <span className="accent">HONEST INTERVIEW</span>
                YOU'LL EVER FACE
              </div>
              <div className="hero-sub">Paste any job description. Face 6 role-specific questions. Speak or type your answers. Get scored on every single one — then find out if you'd get hired.</div>
            </div>
            {error && <div className="err">{error}</div>}
            <div style={{marginBottom:24}}>
              <div className="input-label">Job Description</div>
              <textarea placeholder="Paste the full job description here..." value={jobDesc} onChange={e => setJobDesc(e.target.value)} />
            </div>
            <button className="btn-launch" onClick={startInterview} disabled={jobDesc.trim().length < 50}>
              INITIALIZE INTERVIEW →
            </button>
            <div className="built-by" style={{marginTop:40}}>
              Built by <a href="https://linkedin.com/in/syedsobanshahid" target="_blank">Soban Shahid</a> · K.AI Labs · Follow for daily builds
            </div>
          </div>
        )}

        {/* LOADING */}
        {(phase === "loading" || phase === "evaluating") && (
          <div className="loading">
            <div className="loading-ring" />
            <div className="loading-text">{loadingMsg || "Processing..."}</div>
          </div>
        )}

        {/* INTERVIEW */}
        {phase === "interview" && q && (
          <div className="room">
            <div className="progress-track">
              <div className="progress-fill" style={{width:`${progress}%`}} />
            </div>
            <div className="progress-meta">
              <span>Q{current + 1} / {interview.questions.length}</span>
              <span style={{color:"var(--cyan)"}}>{interview.role}</span>
              <span>{interview.difficulty?.toUpperCase()} LEVEL</span>
            </div>

            <div className="q-card">
              <div className="q-meta">
                <span className="q-num">QUESTION {String(current+1).padStart(2,"0")}</span>
                <span className="q-badge" style={{color:typeColor[q.type]||"#fff",borderColor:typeColor[q.type]||"#333"}}>
                  {typeTag[q.type] || q.type?.toUpperCase()}
                </span>
              </div>
              <div className="q-text">{q.question}</div>
              {!currentEval && (
                <button className="hint-btn" onClick={() => setShowHint(h => !h)}>
                  {showHint ? "▼ Hide hint" : "▶ Show hint"}
                </button>
              )}
              {showHint && !currentEval && <div className="hint-box">💡 {q.what_they_want}</div>}
            </div>

            {!currentEval && (
              <>
                <div className="answer-card">
                  <div className="answer-header">
                    <div className="answer-label">Your Answer</div>
                    <button className={`mic-btn${recording?" recording":""}`} onClick={toggleMic}>
                      {recording ? "⏹ STOP" : "🎤 SPEAK"}
                    </button>
                  </div>
                  <textarea className="answer-input" placeholder="Type your answer here, or hit SPEAK to use your voice..." value={answer} onChange={e => setAnswer(e.target.value)} />
                  <div className="char-count">{answer.length} chars · min 20 to submit</div>
                </div>
                {error && <div className="err">{error}</div>}
                <button className="btn-submit" onClick={submitAnswer} disabled={answer.trim().length < 20}>
                  SUBMIT ANSWER →
                </button>
              </>
            )}

            {currentEval && (
              <div className="feedback">
                <div className="feedback-top">
                  <div style={{textAlign:"center",minWidth:100}}>
                    <div className="feedback-score-num" style={{color:scoreColor(currentEval.score)}}>{currentEval.score}</div>
                    <div className="feedback-grade-badge" style={{color:gradeColor(currentEval.grade),borderColor:gradeColor(currentEval.grade)}}>
                      GRADE {currentEval.grade}
                    </div>
                  </div>
                  <div style={{flex:1}}>
                    <div className="feedback-verdict">{currentEval.verdict}</div>
                    <span className="tag">STRUCTURE: {currentEval.structure?.toUpperCase()}</span>
                    <span className="tag">FILLERS: ~{currentEval.filler_words}</span>
                  </div>
                </div>
                <div className="feedback-body">
                  <div className="fb-grid">
                    <div className="fb-cell">
                      <div className="fb-label" style={{color:"var(--green)"}}>✓ What landed</div>
                      <div className="fb-text">{currentEval.what_landed}</div>
                    </div>
                    <div className="fb-cell">
                      <div className="fb-label" style={{color:"var(--red)"}}>✗ What missed</div>
                      <div className="fb-text">{currentEval.what_missed}</div>
                    </div>
                  </div>
                  <div className="ideal-strip">
                    <div className="ideal-label">Ideal answer would have included</div>
                    <div className="ideal-text">{currentEval.ideal_answer_hint}</div>
                  </div>
                  <button className="btn-next" onClick={nextQuestion}>
                    {current + 1 >= interview.questions.length ? "GENERATE FINAL REPORT →" : "NEXT QUESTION →"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* REPORT */}
        {phase === "report" && report && (
          <div className="report">
            <div className="report-header">
              <div className="report-label">Interview Complete · Final Assessment</div>
              <div className="report-decision" style={{color:decisionColor(report.hiring_decision)}}>{report.hiring_decision}</div>
              <div className="report-score-line">Overall Score: {report.overall_score} / 100</div>
              <div className="report-reason">{report.hiring_decision_reason}</div>
            </div>

            <div className="metrics">
              {Object.entries(report.score_breakdown || {}).map(([k,v]) => (
                <div className="metric" key={k}>
                  <div className="metric-val" style={{color:scoreColor(v)}}>{v}</div>
                  <div className="metric-label">{k}</div>
                </div>
              ))}
            </div>

            <div className="str-grid">
              <div className="rep-section">
                <div className="rep-label" style={{color:"var(--green)"}}>✓ Biggest Strength</div>
                <div className="rep-text">{report.biggest_strength}</div>
              </div>
              <div className="rep-section">
                <div className="rep-label" style={{color:"var(--red)"}}>✗ Holding You Back</div>
                <div className="rep-text">{report.biggest_weakness}</div>
              </div>
            </div>

            <div className="rep-section">
              <div className="rep-label" style={{color:"var(--yellow)"}}>⚡ Top 3 Things To Fix</div>
              <ul className="improvements">
                {report.top_3_improvements?.map((item,i) => (
                  <li key={i}><span className="imp-n">0{i+1}</span><span>{item}</span></li>
                ))}
              </ul>
            </div>

            <div className="rep-section">
              <div className="rep-label" style={{color:"var(--muted2)"}}>Question Breakdown</div>
              {interview.questions.map((q,i) => (
                <div className="qb-row" key={i}>
                  <div className="qb-n">Q{i+1}</div>
                  <div className="qb-q">{q.question}</div>
                  <div className="qb-grade" style={{color:gradeColor(evaluations[i]?.grade)}}>{evaluations[i]?.grade}</div>
                  <div className="qb-score">{evaluations[i]?.score}/100</div>
                </div>
              ))}
            </div>

            <div className="rep-section">
              <div className="rep-label" style={{color:"var(--muted2)"}}>Interviewer's Internal Notes</div>
              <div className="notes-box">"{report.interviewer_notes}"</div>
            </div>

            <button className="restart-btn" onClick={restart}>↩ PRACTICE AGAIN</button>
            <div className="built-by">
              Built by <a href="https://linkedin.com/in/syedsobanshahid" target="_blank">Soban Shahid</a> · K.AI Labs · Follow for daily builds
            </div>
          </div>
        )}
      </div>
    </>
  );
}
