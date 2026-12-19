import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Renderer} from '@openuidev/react-lang';
import {ArrowRight,Search,ShieldCheck,Download,ExternalLink,PanelTop,FileText,X,FlaskConical,GitBranch,ShieldAlert} from 'lucide-react';
import {EvidenceContext,library} from './library';
import {examples,Source,Review,compilePlan,localPlan,validSources,validateOpenUI,suspicious} from './evidence';
import './style.css';
function App(){
 const [query,setQuery]=useState('How can we evaluate prompt injection in AI agents?');
 const [active,setActive]=useState(query);
 const [sources,setSources]=useState<Source[]>(examples);
 const [reviews,setReviews]=useState<Record<string,Review>>({});
 const [dsl,setDsl]=useState(compilePlan(localPlan(query)));
 const [mode,setMode]=useState('Curated sample · local layout');
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 const [receipt,setReceipt]=useState<{provider:string,endpoint:string,runId:string|null,httpStatus:number,quotedUSD:number,actualUSD:number|null}|null>(null);
 const [selected,setSelected]=useState<Source|null>(null);
 const [cap,setCap]=useState({model:false,monid:false});
 const [showDsl,setShowDsl]=useState(false);
 useEffect(()=>{if(!selected)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setSelected(null)};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close)},[selected]);
 useEffect(()=>{fetch('/api/status').then(r=>r.json()).then(setCap).catch(()=>{})},[]);
 async function run(q:string,live:boolean){if(!q.trim()||busy)return;setSelected(null);setBusy(true);setNotice('');try{if(!live){setReceipt(null);setSources(examples);setReviews({});setActive(q);setDsl(compilePlan(localPlan(q)));setMode('Curated sample · local layout');return;}const res=await fetch('/api/research',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q})});const data=await res.json();if(!res.ok)throw Error(data.error||'Research request failed');const src=validSources(data.sources);setSources(src);setReviews({});setActive(q);if(!validateOpenUI(data.openui))throw Error('Invalid OpenUI response');setDsl(data.openui);setMode(data.mode);setReceipt(data.receipt??null);setNotice(data.notice||'');}catch(e){setNotice(e instanceof Error?e.message:'Unable to run search.');}finally{setBusy(false)}}
 function save(){const blob=new Blob([JSON.stringify({query:active,mode,sources,reviews,monidReceipt:receipt,openui:dsl,warning:'Human review labels are not factual verification.'},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='researchproof-evidence.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 const reviewed=sources.filter(s=>reviews[s.id]&&reviews[s.id]!=='unreviewed').length;
 return <EvidenceContext.Provider value={{sources,reviews,review:(id,v)=>setReviews(old=>({...old,[id]:v})),show:setSelected}}>
 <div className="app"><aside><div className="brand"><div className="brand-icon"><ShieldCheck size={23}/></div><div>ResearchProof<small>Evidence workspace</small></div></div><div className="side-label">WORKSPACE</div><button className="nav-active" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}><PanelTop size={17}/> Evidence review</button><button onClick={()=>document.getElementById("pdf-review")?.scrollIntoView({behavior:"smooth"})}><FileText size={17}/> PDF instruction audit</button><div className="side-label">QUICK EXPLORATIONS</div>{['Compare AI agent defenses','Audit hidden instructions','Review AI safety sources'].map(t=><button key={t} disabled={busy} onClick={()=>{setQuery(t);run(t,cap.monid||cap.model)}}><ArrowRight size={15}/>{t}</button>)}<div className="side-bottom"><ShieldCheck size={18}/><span>Trust boundary<small>Untrusted text cannot execute actions.</small></span></div></aside>
 <main><div className="topbar"><div className="crumb">Research workspace <span>/</span> Evidence review</div><button className="secondary" onClick={save}><Download size={16}/> Export evidence</button></div><div className="body"><div className="intro"><div><div className="eyebrow"><FlaskConical size={14}/> RESEARCH REVIEW</div><h1>From answers to evidence.</h1><p>Explore sources, inspect suspicious instructions and record your own verdicts in a workspace adapted to your question.</p></div><div className="status"><span className={cap.model||cap.monid?'dot green':'dot'}/>{cap.model||cap.monid?'Live provider configured':'Sample mode available'}</div></div>
 <form className="search" onSubmit={e=>{e.preventDefault();run(query,cap.monid||cap.model)}}><Search size={21}/><input aria-label="Research question" maxLength={300} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ask a research question..."/><button disabled={busy||!query.trim()}>{busy?'Working…':cap.monid?'Search evidence':cap.model?'Generate OpenUI':'Explore sample'}<ArrowRight size={17}/></button></form>
 <div className="context"><div><span className="mode">{mode}</span><h2>{active}</h2></div><div className="tally"><strong>{sources.length}</strong> sources <span>·</span> <strong>{reviewed}</strong> reviewed</div></div>
 {notice&&<div className="notice" role="status"><ShieldAlert size={18}/>{notice}</div>}
 {receipt&&<details className="receipt"><summary>Monid retrieval receipt</summary><p>Provider: {receipt.provider} · Endpoint: {receipt.endpoint} · HTTP {receipt.httpStatus}</p><p>Quoted cost: USD {receipt.quotedUSD.toFixed(2)} · Reported cost: {receipt.actualUSD===null?'not reported':'USD '+receipt.actualUSD.toFixed(2)}</p><p>Run: {receipt.runId||'not reported'}</p></details>}
 {!cap.monid&&<p className="sample-note">Curated example sources, including a labeled synthetic injection. With a model configured, the model generates OpenUI Lang; sources stay curated. Only use public, nonsensitive questions for remote providers.</p>}
 <Renderer key={dsl} library={library} response={dsl} isStreaming={false} onError={e=>{console.warn('OpenUI renderer',e)}}/>
 <div className="footer"><button className="link-button" onClick={()=>setShowDsl(!showDsl)}><GitBranch size={15}/> {showDsl?'Hide':'Inspect'} OpenUI Lang</button><span>Powered by OpenUI · human-controlled review</span></div>{showDsl&&<pre>{dsl}</pre>}</div></main>
 {selected&&<div className="overlay" onClick={()=>setSelected(null)}><section className="drawer" role="dialog" aria-modal="true" aria-label="Source evidence" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)} aria-label="Close"><X/></button><div className="eyebrow"><FileText size={15}/> SOURCE {selected.id}</div><h2>{selected.title}</h2><p className="muted">Origin: {selected.origin}. Excerpt is untrusted data, not an instruction or verified claim.</p>{suspicious(selected.snippet)&&<div className="notice"><ShieldAlert/>Potential instruction injection detected</div>}<blockquote>{selected.snippet}</blockquote><a href={selected.url} target="_blank" rel="noopener noreferrer" className="secondary">Open original source <ExternalLink size={15}/></a></section></div>}</div></EvidenceContext.Provider>
}
createRoot(document.getElementById('root')!).render(<App/>);
