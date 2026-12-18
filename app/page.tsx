"use client";
import { useEffect, useMemo, useState } from "react";
import { Parts, emptyParts, assemble, analyze, optimize, templates } from "../lib/prompt";

const FIELDS: {key:keyof Parts; label:string; hint:string; rows:number}[] = [
 {key:"role",label:"🎭 Role",hint:"a senior Next.js developer…",rows:1},
 {key:"task",label:"🎯 Task",hint:"What exactly should the AI do?",rows:2},
 {key:"context",label:"🧩 Context",hint:"Who is it for? Why? Background, numbers…",rows:3},
 {key:"format",label:"🧱 Output format",hint:"Bullets, table, headings, length…",rows:1},
 {key:"constraints",label:"🚧 Rules (one per line)",hint:"Max 200 words\nAvoid jargon",rows:3},
 {key:"example",label:"✨ Example (optional)",hint:"Paste an example of the quality/style you want",rows:2},
];
const scoreColor = (s:number)=> s>=70?"text-emerald-300":s>=50?"text-amber-300":"text-rose-300";
const barColor = (s:number)=> s>=70?"bg-emerald-400":s>=50?"bg-amber-400":"bg-rose-400";

export default function Page(){
 const [parts,setParts]=useState<Parts>({...emptyParts, task:"Write a LinkedIn post about my new AI tool", context:"Audience: developers and hiring managers."});
 const [raw,setRaw]=useState("write something good about marketing");
 const [tab,setTab]=useState<"build"|"fix"|"compare">("build");
 const [a,setA]=useState("write a blog post about AI");
 const [b,setB]=useState("");
 const [saved,setSaved]=useState<{name:string;text:string;score:number}[]>([]);
 const [msg,setMsg]=useState("");
 const built=useMemo(()=>assemble(parts),[parts]);
 const builtScore=useMemo(()=>analyze(built),[built]);
 const rawScore=useMemo(()=>analyze(raw),[raw]);
 const fixed=useMemo(()=>optimize(raw),[raw]);
 const fixedScore=useMemo(()=>analyze(fixed),[fixed]);
 const sa=useMemo(()=>analyze(a),[a]); const sb=useMemo(()=>analyze(b),[b]);

 useEffect(()=>{ try{ setSaved(JSON.parse(localStorage.getItem("promptforge")||"[]")); }catch{} },[]);
 useEffect(()=>{ if(!b) setB(optimize(a)); },[]); // eslint-disable-line
 const flash=(m:string)=>{setMsg(m); setTimeout(()=>setMsg(""),2200);};
 const copy=async(t:string)=>{ try{ await navigator.clipboard.writeText(t); flash("Copied ✓ Paste it into ChatGPT, Claude or Gemini."); }catch{ flash("Copy failed — select the text manually."); } };
 const download=(t:string)=>{ const u=URL.createObjectURL(new Blob([t],{type:"text/markdown"})); const l=document.createElement("a"); l.href=u; l.download="promptforge-prompt.md"; l.click(); URL.revokeObjectURL(u); };
 const save=(text:string)=>{ const name=(text.split("\n").find(Boolean)||"Prompt").slice(0,48); const next=[{name,text,score:analyze(text).total},...saved].slice(0,12); setSaved(next); localStorage.setItem("promptforge",JSON.stringify(next)); flash("Saved to your library ✓"); };

 const Score=({r}:{r:ReturnType<typeof analyze>})=>(
  <div>
   <div className="flex items-end gap-3"><span className={`text-5xl font-black ${scoreColor(r.total)}`}>{r.total}</span><span className="text-slate-400 mb-1">/ 100</span><span className="mb-1 font-semibold">{r.verdict}</span></div>
   <div className="mt-4 space-y-2.5">{r.dims.map(d=>(
    <div key={d.key}><div className="flex justify-between text-sm"><span>{d.label}</span><span className={scoreColor(d.score)}>{d.score}</span></div>
    <div className="h-2 bg-white/10 rounded-full overflow-hidden"><div className={`h-full ${barColor(d.score)} transition-all`} style={{width:d.score+"%"}}/></div>
    <p className="text-xs text-slate-400 mt-0.5">{d.tip}</p></div>))}
   </div>
   <p className="text-xs text-slate-500 mt-3">{r.words} words · {r.chars} characters · ≈{r.tokens} tokens</p>
  </div>);

 return (<main className="max-w-6xl mx-auto px-4 py-10">
  <header className="text-center mb-8">
   <div className="text-5xl mb-2">🔮</div>
   <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">PromptForge</h1>
   <p className="text-slate-300 mt-2 max-w-2xl mx-auto">Weak prompt in, strong prompt out. Build, score and fix AI prompts in seconds — the difference between “meh” and magic from ChatGPT, Claude or Gemini.</p>
   <p className="text-xs text-slate-500 mt-2">Free · No sign-up · Runs 100% in your browser · Nothing is uploaded</p>
  </header>

  <div className="flex flex-wrap gap-2 justify-center mb-6">
   {templates.map(t=><button key={t.name} onClick={()=>{setParts(t.parts);setTab("build");flash(t.name+" template loaded ✓");}} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-fuchsia-400/60 text-sm">{t.icon} {t.name}</button>)}
  </div>

  <div className="flex gap-2 justify-center mb-6">
   {([["build","🛠️ Build a prompt"],["fix","🩹 Fix my prompt"],["compare","⚔️ A/B compare"]] as const).map(([k,l])=>(
    <button key={k} onClick={()=>setTab(k)} className={`px-4 py-2 rounded-xl font-semibold ${tab===k?"bg-fuchsia-600":"bg-white/5 border border-white/10"}`}>{l}</button>))}
  </div>
  {msg&&<div className="text-center text-emerald-300 mb-4 fadeup">{msg}</div>}

  {tab==="build"&&<div className="grid md:grid-cols-2 gap-6">
   <section className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
    {FIELDS.map(f=><label key={f.key} className="block"><span className="font-semibold text-sm">{f.label}</span>
     <textarea rows={f.rows} value={parts[f.key]} placeholder={f.hint} onChange={e=>setParts({...parts,[f.key]:e.target.value})} className="mt-1 w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 outline-none focus:border-fuchsia-400"/></label>)}
    <label className="block"><span className="font-semibold text-sm">🎨 Tone</span>
     <select value={parts.tone} onChange={e=>setParts({...parts,tone:e.target.value})} className="mt-1 w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2">
      {["Professional","Friendly","Simple & clear","Formal","Casual","Direct","Encouraging"].map(t=><option key={t}>{t}</option>)}</select></label>
   </section>
   <section className="space-y-6">
    <div className="bg-white/5 border border-white/10 rounded-2xl p-5"><h2 className="font-bold mb-3">📊 Live prompt score</h2><Score r={builtScore}/></div>
    <div className="bg-white/5 border border-fuchsia-400/30 rounded-2xl p-5">
     <h2 className="font-bold mb-2">✨ Your forged prompt</h2>
     <pre className="whitespace-pre-wrap text-sm bg-black/30 rounded-xl p-4 max-h-72 overflow-auto">{built||"Fill the fields and your prompt appears here…"}</pre>
     <div className="flex flex-wrap gap-2 mt-3">
      <button onClick={()=>copy(built)} className="px-4 py-2 rounded-xl bg-fuchsia-600 font-semibold">📋 Copy prompt</button>
      <button onClick={()=>download(built)} className="px-4 py-2 rounded-xl bg-white/10">⬇️ Download .md</button>
      <button onClick={()=>save(built)} className="px-4 py-2 rounded-xl bg-white/10">💾 Save</button>
     </div>
    </div>
   </section>
  </div>}

  {tab==="fix"&&<div className="grid md:grid-cols-2 gap-6">
   <section className="bg-white/5 border border-white/10 rounded-2xl p-5">
    <h2 className="font-bold mb-2">Paste your current prompt</h2>
    <textarea rows={6} value={raw} onChange={e=>setRaw(e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 outline-none focus:border-fuchsia-400" placeholder="e.g. write something good about marketing"/>
    <div className="mt-4"><Score r={rawScore}/></div>
   </section>
   <section className="bg-white/5 border border-emerald-400/30 rounded-2xl p-5">
    <h2 className="font-bold mb-2">🩹 Optimized version <span className="text-emerald-300">({rawScore.total} → {fixedScore.total})</span></h2>
    <pre className="whitespace-pre-wrap text-sm bg-black/30 rounded-xl p-4 max-h-80 overflow-auto">{fixed}</pre>
    <div className="flex gap-2 mt-3"><button onClick={()=>copy(fixed)} className="px-4 py-2 rounded-xl bg-emerald-600 font-semibold">📋 Copy fixed prompt</button>
    <button onClick={()=>save(fixed)} className="px-4 py-2 rounded-xl bg-white/10">💾 Save</button></div>
    <p className="text-xs text-slate-400 mt-3">The optimizer adds the missing pieces automatically: expert role, output format, rules and step-by-step thinking.</p>
   </section>
  </div>}

  {tab==="compare"&&<div className="grid md:grid-cols-2 gap-6">
   {([["Prompt A",a,setA,sa],["Prompt B",b,setB,sb]] as const).map(([label,val,set,r])=>(
    <section key={label} className={`bg-white/5 border rounded-2xl p-5 ${r.total>=(label==="Prompt A"?sb.total:sa.total)&&val?"border-emerald-400/60":"border-white/10"}`}>
     <h2 className="font-bold mb-2">{label} {val&&r.total>=(label==="Prompt A"?sb.total:sa.total)?"🏆":""}</h2>
     <textarea rows={7} value={val} onChange={e=>set(e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 outline-none focus:border-fuchsia-400"/>
     <div className="mt-4"><Score r={r}/></div>
     <button onClick={()=>copy(val)} className="mt-3 px-4 py-2 rounded-xl bg-white/10">📋 Copy</button>
    </section>))}
  </div>}

  {saved.length>0&&<section className="mt-8 bg-white/5 border border-white/10 rounded-2xl p-5">
   <h2 className="font-bold mb-3">💾 Your saved prompts</h2>
   <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{saved.map((s,i)=>(
    <div key={i} className="bg-black/30 rounded-xl p-3"><p className="text-sm font-semibold truncate">{s.name}</p>
    <p className={`text-xs ${scoreColor(s.score)}`}>Score {s.score}/100</p>
    <div className="flex gap-2 mt-2"><button onClick={()=>copy(s.text)} className="text-xs px-2 py-1 rounded bg-white/10">Copy</button>
    <button onClick={()=>{const n=saved.filter((_,j)=>j!==i);setSaved(n);localStorage.setItem("promptforge",JSON.stringify(n));}} className="text-xs px-2 py-1 rounded bg-white/10">Delete</button></div></div>))}
   </div></section>}

  <section className="mt-8 grid sm:grid-cols-3 gap-4 text-sm">
   {[["🤖 ChatGPT","Loves clear format + examples. Ask for tables when comparing options."],["🧠 Claude","Responds well to role + context and XML-style sections for long inputs."],["✨ Gemini","Strong with step-by-step requests and 'think before answering' instructions."]].map(([t,d])=>(
    <div key={t} className="bg-white/5 border border-white/10 rounded-2xl p-4"><h3 className="font-bold mb-1">{t}</h3><p className="text-slate-400">{d}</p></div>))}
  </section>
  <footer className="text-center text-xs text-slate-500 mt-10">Built by Dilawar Ayaz · Next.js + TypeScript + Tailwind CSS · PromptForge scores prompts locally with a 6-dimension heuristic engine — no AI API, no uploads.</footer>
 </main>);
}
