export interface Parts { role:string; task:string; context:string; format:string; tone:string; constraints:string; example:string }
export const emptyParts: Parts = { role:"", task:"", context:"", format:"", tone:"Professional", constraints:"", example:"" };

export function assemble(p: Parts): string {
  const out: string[] = [];
  if (p.role.trim()) out.push(`You are ${p.role.trim().replace(/^you are\s+/i,"")}.`);
  if (p.task.trim()) out.push(`Task: ${p.task.trim()}`);
  if (p.context.trim()) out.push(`Context:\n${p.context.trim()}`);
  if (p.format.trim()) out.push(`Output format: ${p.format.trim()}`);
  if (p.tone.trim()) out.push(`Tone: ${p.tone.trim()}.`);
  if (p.constraints.trim()) out.push(`Rules:\n${p.constraints.split("\n").filter(Boolean).map(l=>l.trim().startsWith("-")?l.trim():`- ${l.trim()}`).join("\n")}`);
  if (p.example.trim()) out.push(`Example of the style/quality I want:\n${p.example.trim()}`);
  if (out.length) out.push("Before answering, think step by step. If anything is unclear, ask me one short question instead of guessing.");
  return out.join("\n\n");
}

export interface Dim { key:string; label:string; score:number; tip:string }
const has = (t:string, words:string[]) => words.some(w=>t.toLowerCase().includes(w));

export function analyze(text:string): { total:number; dims:Dim[]; words:number; chars:number; tokens:number; verdict:string } {
  const t = text.trim(); const low = t.toLowerCase();
  const words = t ? t.split(/\s+/).length : 0;
  const sentences = t ? t.split(/[.!?\n]+/).filter(s=>s.trim().length>2).length : 0;
  const numbers = (t.match(/\d+/g)||[]).length;
  const vague = ["something","stuff","good","nice","etc","whatever","somehow","things"].filter(w=>low.includes(w)).length;

  const clarity = Math.max(0, Math.min(100, (words>=15?45:words*3) + (sentences>=2?25:10) + (has(low,["task:","write","create","explain","analyse","analyze","generate","summarize","review","build","list"])?30:0) - vague*8));
  const context = Math.min(100, (has(low,["context","because","audience","for a","for an","my ","our ","background","goal"])?45:10) + Math.min(35, words>60?35:words>30?22:words>15?10:0) + (numbers?20:0));
  const format = Math.min(100, (has(low,["format","bullet","table","json","markdown","heading","sections","list","paragraph","steps"])?55:8) + (has(low,["word","words","characters","sentences","lines","length"])?30:0) + (has(low,["example","like this"])?15:0));
  const constraints = Math.min(100, (has(low,["must","avoid","never","only","do not","don't","rules","limit","max","at most","at least"])?55:10) + (numbers>=2?30:numbers?15:0) + (t.includes("- ")?15:0));
  const persona = Math.min(100, (has(low,["you are","act as","expert","senior","specialist","teacher","coach","engineer","writer","analyst"])?70:15) + (has(low,["tone","friendly","professional","formal","casual","simple"])?30:0));
  const reasoning = Math.min(100, (has(low,["step by step","think","reason","before answering","check","verify","ask me","clarify"])?65:15) + (has(low,["example","sample"])?35:0));

  const dims: Dim[] = [
    {key:"clarity",label:"Clarity",score:clarity,tip:clarity>=70?"Clear task. Keep verbs specific.":"Start with a strong verb and one clear goal (write, explain, review…)."},
    {key:"context",label:"Context",score:context,tip:context>=70?"Good background for the AI.":"Add who it is for, why you need it, and any numbers or background."},
    {key:"format",label:"Output format",score:format,tip:format>=70?"Format is well defined.":"Say the shape: bullets, table, headings, JSON — and a length."},
    {key:"constraints",label:"Rules & limits",score:constraints,tip:constraints>=70?"Boundaries are clear.":"Add rules: what to avoid, max length, must-include points."},
    {key:"persona",label:"Role & tone",score:persona,tip:persona>=70?"Role and tone set.":"Give the AI a role (“You are a senior…”) and a tone."},
    {key:"reasoning",label:"Reasoning & examples",score:reasoning,tip:reasoning>=70?"Thinking + example included.":"Ask it to think step by step and show one example."},
  ];
  const total = Math.round(dims.reduce((a,d)=>a+d.score,0)/dims.length);
  const verdict = total>=85?"Excellent — ready to send":total>=70?"Strong prompt":total>=50?"Decent, but fixable gaps":total>=30?"Weak — the AI will guess a lot":"Too vague — rebuild it below";
  return { total, dims, words, chars:t.length, tokens:Math.ceil(t.length/4), verdict };
}

export function optimize(text:string): string {
  const t = text.trim(); if(!t) return "";
  const low=t.toLowerCase(); const adds:string[]=[];
  if(!has(low,["you are","act as"])) adds.push("You are an expert assistant with deep, practical experience in this topic.");
  if(!has(low,["format","bullet","table","heading","sections"])) adds.push("Output format: clear headings with short bullet points. Keep it easy to scan.");
  if(!has(low,["must","avoid","only","do not"])) adds.push("Rules:\n- Be specific and practical, no generic filler.\n- If you are unsure about a fact, say so instead of inventing it.\n- Keep the answer focused on my exact request.");
  if(!has(low,["step by step","think"])) adds.push("Before answering, think step by step. If anything is unclear, ask me one short question instead of guessing.");
  return [...adds.slice(0,1), `Task: ${t.replace(/^task:\s*/i,"")}`, ...adds.slice(1)].join("\n\n");
}

export interface Template { name:string; icon:string; parts:Parts }
export const templates: Template[] = [
 {name:"Code Review",icon:"💻",parts:{role:"a senior software engineer who reviews code for bugs, security and readability",task:"Review the code I paste and list the most important problems first, each with a fixed version.",context:"I am a full-stack developer. The code runs in production, so correctness and security matter most.",format:"A table: Issue | Severity | Why it matters | Fix. Then a short summary.",tone:"Direct and practical",constraints:"Max 8 issues\nDo not rewrite the whole file\nFlag any security risk first",example:""}},
 {name:"Learn Anything",icon:"🎓",parts:{role:"a patient teacher who explains hard topics with simple real-life examples",task:"Teach me the topic I name, from zero to a working understanding, then quiz me with 3 questions.",context:"I am a beginner. I learn best with examples before theory.",format:"Short sections: Simple idea, Real example, How it works, Common mistakes, Quiz.",tone:"Friendly and simple",constraints:"No jargon without explaining it\nKeep each section under 120 words",example:""}},
 {name:"Marketing Copy",icon:"📣",parts:{role:"a conversion copywriter who writes short, honest, benefit-driven copy",task:"Write launch copy for the product I describe: one headline, one sub-headline and 3 benefit bullets.",context:"Audience: busy professionals who value time. Product solves one painful daily problem.",format:"Headline (max 8 words), sub-headline (max 20 words), then 3 bullets.",tone:"Confident, not hypey",constraints:"No exclamation marks\nNo words like 'revolutionary' or 'game-changer'",example:""}},
 {name:"Data Analyst",icon:"📊",parts:{role:"a data analyst who finds patterns and explains them in plain English",task:"Analyse the data I paste: top 3 insights, anything unusual, and what I should do next.",context:"I need decisions, not just numbers. Show your working briefly.",format:"Headings: Key insights, Surprises, Recommended actions. Use a small table where it helps.",tone:"Clear and evidence-based",constraints:"Quote the exact numbers behind each insight\nSay clearly if the data is too small to conclude",example:""}},
 {name:"Business Plan",icon:"🚀",parts:{role:"a startup mentor who has helped small businesses reach first revenue",task:"Turn my idea into a simple 30-day action plan to get the first 10 paying customers.",context:"Small budget, solo founder, selling online. I can work 2 hours a day on this.",format:"Week-by-week plan with one main goal per week and daily actions in bullets.",tone:"Practical and encouraging",constraints:"No paid ads in the first 30 days\nEvery action must cost under $20",example:""}},
 {name:"Email Writer",icon:"✉️",parts:{role:"a professional writer who writes short emails people actually reply to",task:"Write the email I describe in under 120 words, with 3 subject-line options.",context:"The reader is busy and does not know me well. One clear ask at the end.",format:"Subject options first, then the email body.",tone:"Polite, warm, professional",constraints:"Max 120 words\nOne call to action only\nNo 'I hope this email finds you well'",example:""}},
];
